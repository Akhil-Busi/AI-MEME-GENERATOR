# backend/ai_engine.py

import os
import uuid
import json
from PIL import Image, ImageDraw, ImageFont
import torch
from transformers import pipeline
from ultralytics import YOLO
import google.generativeai as genai

# --- SETUP AND MODEL INITIALIZATION ---
print("Initializing AI engine models...")
placement_model = YOLO("yolov8n.pt")
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Using device: {device}")
captioner = pipeline("image-to-text", model="Salesforce/blip-image-captioning-large", device=device)

# --- SECURELY CONFIGURE GEMINI API ---
try:
    GOOGLE_API_KEY = "AIzaSyC_0t-qvt8Lu2G7dCMGg2fsZmueEeg3Z50"
    if not GOOGLE_API_KEY:
        print("\n--- WARNING: GOOGLE_API_KEY environment variable not found. ---")
    genai.configure(api_key=GOOGLE_API_KEY)
except Exception as e:
    print(f"Error configuring Google Gemini: {e}")
print("AI engine models initialized.")

# --- UNIVERSAL IMAGE CREATION FUNCTION (ENHANCED) ---
def create_final_meme(image_path, top_text, bottom_text, output_dir, is_template=True):
    try:
        full_image_path = os.path.join('data', 'images', image_path) if is_template else image_path
        font_path = os.path.join('fonts', 'impact.ttf')
        img = Image.open(full_image_path).convert("RGB")
        draw = ImageDraw.Draw(img)
        img_width, img_height = img.size

        def draw_text_with_outline(text, position):
            font_size = int(img_height / 10)
            font = ImageFont.truetype(font_path, font_size)
            while font.getbbox(text)[2] > img_width * 0.95:
                font_size -= 4
                font = ImageFont.truetype(font_path, font_size)
            text_bbox = font.getbbox(text)
            x = (img_width - text_bbox[2]) / 2
            y = 15 if position == 'top' else img_height - text_bbox[3] - 15
            for offset in [(-2,-2), (2,-2), (-2,2), (2,2), (0,-2), (0,2), (-2,0), (2,0)]:
                draw.text((x + offset[0], y + offset[1]), text, font=font, fill="black")
            draw.text((x, y), text, font=font, fill="white")

        if top_text: draw_text_with_outline(top_text.upper(), 'top')
        if bottom_text: draw_text_with_outline(bottom_text.upper(), 'bottom')

        new_filename = f"meme-{uuid.uuid4()}.jpg"
        img.save(os.path.join(output_dir, new_filename))
        return new_filename
    except Exception as e:
        print(f"Error in create_final_meme: {e}")
        return None

# --- MODE 1: TEXT-TO-MEME GENERATION ---
def generate_meme_from_text(user_prompt, search_engine, output_dir):
    search_results = search_engine.search(user_prompt, top_k=1)
    if not search_results: return {"success": False, "error": "AI couldn't find a matching template."}
    template = search_results[0]
    
    caption_prompt = f"You are a witty meme writer. A user wants a meme about '{user_prompt}'. The chosen template is '{template['name']}' ({template['description']}). Generate a short, funny 'top_text' and 'bottom_text'. Your response must be only a valid JSON object like {{\"top_text\": \"TOP\", \"bottom_text\": \"BOTTOM\"}}."
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(caption_prompt, generation_config=genai.types.GenerationConfig(response_mime_type="application/json"))
        captions = json.loads(response.text)
    except Exception as e:
        return {"success": False, "error": f"AI caption writer failed: {e}"}

    final_meme_file = create_final_meme(template['image_file'], captions.get('top_text', ''), captions.get('bottom_text', ''), output_dir)
    return {"success": True, "meme_url": f"/api/uploads/{final_meme_file}"} if final_meme_file else {"success": False, "error": "Failed to create final image."}

# --- MODE 2: IMAGE-TO-MEME GENERATION ---
def generate_meme_from_image(image_path, output_dir):
    try:
        description = captioner(image_path)[0]['generated_text']
        print(f"DEBUG: Image description is: '{description}'")
        
        caption_prompt = f"""You are a creative and funny AI meme generator. Look at an image description and invent a witty caption. DO NOT just repeat the description. Be creative. Example: Image Description: 'a cat on a laptop'. Creative Caption: 'Me pretending to work'. FINAL TASK: Image Description: '{description}'. Your response must be a valid JSON object like {{\"caption\": \"YOUR FUNNY CAPTION\"}}."""
        
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(caption_prompt, generation_config=genai.types.GenerationConfig(response_mime_type="application/json"))
        caption_text = json.loads(response.text).get('caption', '')
        print(f"DEBUG: AI generated caption: '{caption_text}'")
    except Exception as e:
        return {"success": False, "error": f"AI caption writer failed: {e}"}

    placement_info = find_best_text_placement(image_path)
    top_text = caption_text if placement_info['y_percent'] < 45 else ""
    bottom_text = caption_text if placement_info['y_percent'] >= 45 else ""
    final_meme_file = create_final_meme(image_path, top_text, bottom_text, output_dir, is_template=False)
    return {"success": True, "meme_url": f"/api/uploads/{final_meme_file}"} if final_meme_file else {"success": False, "error": "Failed to create final image."}

# --- MODE 3: IMAGE-AND-TEXT-TO-MEME GENERATION ---
def generate_meme_from_image_and_text(image_path, user_text, output_dir):
    placement_info = find_best_text_placement(image_path)
    top_text = user_text if placement_info['y_percent'] < 45 else ""
    bottom_text = user_text if placement_info['y_percent'] >= 45 else ""
    final_meme_file = create_final_meme(image_path, top_text, bottom_text, output_dir, is_template=False)
    return {"success": True, "meme_url": f"/api/uploads/{final_meme_file}"} if final_meme_file else {"success": False, "error": "Failed to create final image."}

def find_best_text_placement(image_path):
    results = placement_model(image_path)[0]
    img_height = results.orig_shape[0]
    object_boxes = results.boxes.xyxy.tolist() if results.boxes else []
    best_slice_idx, min_overlap = -1, float('inf')
    for i in range(10):
        slice_y_start, slice_y_end = (i / 10) * img_height, ((i + 1) / 10) * img_height
        current_overlap = sum(1 for box in object_boxes if not (box[3] < slice_y_start or box[1] > slice_y_end))
        if current_overlap < min_overlap:
            min_overlap, best_slice_idx = current_overlap, i
    return {'y_percent': (best_slice_idx / 10) * 100}
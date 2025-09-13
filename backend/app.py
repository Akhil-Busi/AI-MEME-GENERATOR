# backend/app.py

import os
import uuid
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from search import MemeSearch
from ai_engine import (
    generate_meme_from_text,
    generate_meme_from_image,
    generate_meme_from_image_and_text
)

# --- SETUP ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, 'uploads')
os.makedirs(UPLOAD_DIR, exist_ok=True)
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})
search_engine = MemeSearch() # Initialize the search engine

# --- API ROUTES FOR THE THREE MODES ---

@app.route("/api/mode1/generate-text-to-meme", methods=["POST"])
def mode1_route():
    user_prompt = request.get_json().get("prompt")
    if not user_prompt: return jsonify({"error": "Prompt is required"}), 400
    result = generate_meme_from_text(user_prompt, search_engine, UPLOAD_DIR)
    return jsonify(result), 200 if result['success'] else 500

@app.route("/api/mode2/generate-image-to-meme", methods=["POST"])
def mode2_route():
    if 'image' not in request.files: return jsonify({"error": "Image is required"}), 400
    file = request.files['image']
    filepath = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}-{file.filename}")
    file.save(filepath)
    result = generate_meme_from_image(filepath, UPLOAD_DIR)
    os.remove(filepath) # Clean up original upload
    return jsonify(result), 200 if result['success'] else 500

@app.route("/api/mode3/generate-image-and-text-to-meme", methods=["POST"])
def mode3_route():
    if 'image' not in request.files: return jsonify({"error": "Image is required"}), 400
    user_text = request.form.get("text")
    if not user_text: return jsonify({"error": "Text is required"}), 400
    file = request.files['image']
    filepath = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}-{file.filename}")
    file.save(filepath)
    result = generate_meme_from_image_and_text(filepath, user_text, UPLOAD_DIR)
    os.remove(filepath) # Clean up original upload
    return jsonify(result), 200 if result['success'] else 500

# --- UTILITY ROUTES ---
@app.route('/api/uploads/<path:filename>')
def serve_upload(filename):
    return send_from_directory(UPLOAD_DIR, filename)

if __name__ == "__main__":
    app.run(debug=True, port=5000)
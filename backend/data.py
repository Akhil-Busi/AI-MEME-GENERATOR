# backend/dataset.py

import json

def load_dataset(path="data/memes.json"):
    """
    Loads the meme dataset from a JSON file.
    """
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)
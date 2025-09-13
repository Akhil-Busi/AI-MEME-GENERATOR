# backend/search.py

import numpy as np
from sentence_transformers import SentenceTransformer
from data import load_dataset

class MemeSearch:
    def __init__(self, dataset_path="data/memes.json"):
        """
        Initializes the search engine. This method is called only once when
        the Flask application starts.
        """
        print("Initializing MemeSearch engine...")
        
        # 1. Load the powerful sentence transformer model
        self.model = SentenceTransformer("all-MiniLM-L6-v2")
        
        # 2. Load your meme data using the helper function
        self.dataset = load_dataset(dataset_path)
        
        # 3. Create a rich text 'corpus' for each meme. This is a critical improvement.
        # We combine the name, description, and tags for a full semantic understanding.
        self.corpus = []
        for meme in self.dataset:
            tags = ", ".join(meme.get("tags", []))
            combined_text = f"{meme['name']}. {meme['description']} Common themes are: {tags}"
            self.corpus.append(combined_text)
            
        # 4. Encode the entire corpus to create embeddings (numerical representations).
        # This is done only ONCE on startup, making searches very fast.
        print("Creating embeddings for the meme dataset. This might take a moment...")
        self.embeddings = self.model.encode(self.corpus, convert_to_numpy=True)
        print("MemeSearch engine is ready.")

    def search(self, query, top_k=5, threshold=0.3):
        """
        Searches for the most relevant memes for a given query.
        Returns a LIST of the top_k best matches that are above the score threshold.
        """
        if not query:
            return []
            
        # Encode the user's search query into an embedding
        query_emb = self.model.encode([query], convert_to_numpy=True)[0]
        
        # Calculate the cosine similarity between the query and all meme embeddings
        scores = np.dot(self.embeddings, query_emb) / (
            np.linalg.norm(self.embeddings, axis=1) * np.linalg.norm(query_emb)
        )
        
        # Get the indices of the top_k highest scores
        top_indices = np.argsort(scores)[-top_k:][::-1]

        results = []
        for idx in top_indices:
            score = scores[idx]
            # Only include results that are a reasonably good match
            if score >= threshold:
                meme_data = self.dataset[idx].copy()
                meme_data['score'] = float(score) # Add the AI's confidence score
                results.append(meme_data)
        
        return results
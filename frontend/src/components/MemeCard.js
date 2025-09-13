// frontend/src/components/MemeCard.js

import React from 'react';

// CHANGE 1: The base URL now includes /api
const API_URL = 'http://localhost:5000/api';

const MemeCard = ({ meme }) => {
  // CHANGE 2: The URL construction is simpler
  const imageUrl = `${API_URL}/images/${meme.image_file}`;

  return (
    <div className="meme-card">
      <img src={imageUrl} alt={meme.name} />
      <h3>{meme.name}</h3>
      <p>Match Score: {Math.round(meme.score * 100)}%</p>
    </div>
  );
};

export default MemeCard;
// frontend/src/components/TemplateFinder.js

import React, { useState } from 'react';
// CORRECTED PATH: '../api' means go up one folder from 'components' to 'src'
import { findMemes } from '../api'; 
// CORRECTED PATH: './MemeCard' means look in the current 'components' folder
import MemeCard from './MemeCard'; 

const TemplateFinder = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (event) => {
    event.preventDefault();
    if (!query) return;

    setIsLoading(true);
    setHasSearched(true);
    const memeResults = await findMemes(query);
    setResults(memeResults);
    setIsLoading(false);
  };

  return (
    <div>
      <p>Type a concept and the AI will suggest the best meme template!</p>
      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., when you realize your code works"
          autoFocus
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Searching...' : 'Find Meme'}
        </button>
      </form>

      <div className="results-container">
        {isLoading && <p className="loading-text">🧠 AI is searching...</p>}
        {!isLoading && hasSearched && results.length === 0 && (
          <p className="no-results-text">No match found 😥. Try a different phrase!</p>
        )}
        <div className="meme-grid">
          {results.map((meme) => (
            <MemeCard key={meme.name} meme={meme} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemplateFinder;
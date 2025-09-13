import React from 'react';

const API_URL = 'http://localhost:5000';

const MemeResult = ({ isLoading, result, loadingText }) => {
    if (isLoading) {
        return <p className="loading-text">{loadingText}</p>;
    }
    if (!result) return null;

    if (result.success) {
        return (
            <div className="final-meme-container">
                <h3>Success! Here is your meme:</h3>
                <img src={`${API_URL}${result.meme_url}`} alt="Generated AI Meme" />
                <a href={`${API_URL}${result.meme_url}`} download="ai-meme.jpg" className="download-button">Download</a>
            </div>
        );
    } else {
        return <p className="no-results-text">Error: {result.error}</p>;
    }
};

export default MemeResult;
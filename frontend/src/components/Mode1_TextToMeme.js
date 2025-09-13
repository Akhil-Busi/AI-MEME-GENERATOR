import React, { useState } from 'react';
import { generateMemeFromText } from '../api';
import MemeResult from './MemeResult'; // A reusable component for showing results

const Mode1_TextToMeme = () => {
    const [prompt, setPrompt] = useState('');
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setResult(null);
        const response = await generateMemeFromText(prompt);
        setResult(response);
        setIsLoading(false);
    };

    return (
        <div>
            <h2>Mode 1: Text-to-Meme Generator</h2>
            <p>Describe an idea, and the AI will create a complete meme for you.</p>
            <form onSubmit={handleSubmit} className="search-form">
                <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="e.g., a cat being a detective" autoFocus/>
                <button type="submit" disabled={isLoading}>{isLoading ? 'Generating...' : 'Create Meme'}</button>
            </form>
            <MemeResult isLoading={isLoading} result={result} loadingText="AI is choosing a template, writing a caption, and building your meme..." />
        </div>
    );
};
export default Mode1_TextToMeme;
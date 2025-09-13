import React, { useState } from 'react';
import { generateMemeFromImageAndText } from '../api';
import MemeResult from './MemeResult';

const Mode3_ImageAndText = () => {
    const [image, setImage] = useState(null);
    const [text, setText] = useState('');
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!image || !text) return;
        setIsLoading(true);
        setResult(null);
        const response = await generateMemeFromImageAndText(image, text);
        setResult(response);
        setIsLoading(false);
    };

    return (
        <div>
            <h2>Mode 3: AI Layout Optimizer</h2>
            <p>Upload an image and provide text, and the AI will place it perfectly.</p>
            <form onSubmit={handleSubmit} className="search-form">
                <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
                <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder="Your witty caption" />
                <button type="submit" disabled={isLoading || !image || !text}>{isLoading ? 'Generating...' : 'Create Meme'}</button>
            </form>
            <MemeResult isLoading={isLoading} result={result} loadingText="AI is analyzing the layout and placing your text..." />
        </div>
    );
};
export default Mode3_ImageAndText;
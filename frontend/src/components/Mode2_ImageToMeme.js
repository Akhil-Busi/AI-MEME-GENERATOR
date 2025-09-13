import React, { useState } from 'react';
import { generateMemeFromImage } from '../api';
import MemeResult from './MemeResult';

const Mode2_ImageToMeme = () => {
    const [image, setImage] = useState(null);
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!image) return;
        setIsLoading(true);
        setResult(null);
        const response = await generateMemeFromImage(image);
        setResult(response);
        setIsLoading(false);
    };

    return (
        <div>
            <h2>Mode 2: Image-to-Meme Generator</h2>
            <p>Upload an image, and the AI will write a witty caption for it.</p>
            <form onSubmit={handleSubmit} className="search-form">
                <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
                <button type="submit" disabled={isLoading || !image}>{isLoading ? 'Generating...' : 'Create Meme'}</button>
            </form>
            <MemeResult isLoading={isLoading} result={result} loadingText="AI is analyzing your image, writing a joke, and placing the text..." />
        </div>
    );
};
export default Mode2_ImageToMeme;
import React, { useState } from 'react';
import { generateCaption } from '../api';

const CaptionCrafter = () => {
  const [image, setImage] = useState(null);
  const [caption, setCaption] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
    setCaption('');
  };

  const handleGenerate = async () => {
    if (!image) return;
    setIsLoading(true);
    setCaption('');
    const result = await generateCaption(image);
    setCaption(result.caption);
    setIsLoading(false);
  };

  return (
    <div>
      <h2>AI Caption Crafter</h2>
      <p>Upload an image and the AI will write a meme caption for you.</p>
      <input type="file" accept="image/*" onChange={handleImageChange} />
      <button onClick={handleGenerate} disabled={!image || isLoading}>
        {isLoading ? 'Generating...' : 'Generate Caption'}
      </button>
      
      {isLoading && <p>AI is thinking creatively...</p>}

      {caption && (
        <div style={{ marginTop: '20px' }}>
          <h3>AI Suggested Caption:</h3>
          <textarea value={caption} readOnly style={{ width: '80%', padding: '10px', fontSize: '1.2rem' }} />
        </div>
      )}

      {image && !caption && !isLoading && (
         <img src={URL.createObjectURL(image)} alt="Upload preview" style={{ maxWidth: '80%', borderRadius: '8px', marginTop: '20px' }} />
      )}
    </div>
  );
};

export default CaptionCrafter;
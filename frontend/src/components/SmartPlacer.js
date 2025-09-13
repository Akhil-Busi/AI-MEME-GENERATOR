import React, { useState } from 'react';
import { getPlacement } from '../api';

const SmartPlacer = () => {
  const [image, setImage] = useState(null);
  const [placement, setPlacement] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
    setPlacement(null);
  };

  const handleFindPlacement = async () => {
    if (!image) return;
    setIsLoading(true);
    const result = await getPlacement(image);
    setPlacement(result);
    setIsLoading(false);
  };

  return (
    <div>
      <h2>AI Smart Placer</h2>
      <p>Upload an image and the AI will find the best spot for text.</p>
      <input type="file" accept="image/*" onChange={handleImageChange} />
      <button onClick={handleFindPlacement} disabled={!image || isLoading}>
        {isLoading ? 'Analyzing...' : 'Find Placement'}
      </button>

      {image && (
        <div style={{ position: 'relative', marginTop: '20px' }}>
          <img src={URL.createObjectURL(image)} alt="Upload preview" style={{ maxWidth: '100%', borderRadius: '8px' }} />
          {placement && (
            <div style={{
              position: 'absolute',
              top: `${placement.y_percent}%`,
              left: 0,
              width: '100%',
              height: `${placement.height_percent}%`,
              backgroundColor: 'rgba(52, 152, 219, 0.5)',
              border: '2px dashed white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '1.2rem',
              fontWeight: 'bold'
            }}>
              Suggested Area
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SmartPlacer;
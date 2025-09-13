// frontend/src/api.js
const API_URL = 'http://localhost:5000/api';

const handleApiResponse = async (response) => {
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'A server error occurred.');
    }
    return response.json();
};

export const generateMemeFromText = async (prompt) => {
    try {
        const response = await fetch(`${API_URL}/mode1/generate-text-to-meme`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt }),
        });
        return await handleApiResponse(response);
    } catch (error) {
        return { success: false, error: error.message };
    }
};

export const generateMemeFromImage = async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    try {
        const response = await fetch(`${API_URL}/mode2/generate-image-to-meme`, {
            method: 'POST',
            body: formData,
        });
        return await handleApiResponse(response);
    } catch (error) {
        return { success: false, error: error.message };
    }
};

export const generateMemeFromImageAndText = async (imageFile, text) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('text', text);
    try {
        const response = await fetch(`${API_URL}/mode3/generate-image-and-text-to-meme`, {
            method: 'POST',
            body: formData,
        });
        return await handleApiResponse(response);
    } catch (error) {
        return { success: false, error: error.message };
    }
};
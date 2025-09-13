// frontend/src/App.js
import React, { useState } from 'react';
import './App.css';
import Mode1_TextToMeme from './components/Mode1_TextToMeme';
import Mode2_ImageToMeme from './components/Mode2_ImageToMeme';
import Mode3_ImageAndText from './components/Mode3_ImageAndText';

function App() {
    const [mode, setMode] = useState('mode1');

    const renderModule = () => {
        switch (mode) {
            case 'mode2': return <Mode2_ImageToMeme />;
            case 'mode3': return <Mode3_ImageAndText />;
            case 'mode1': default: return <Mode1_TextToMeme />;
        }
    };

    return (
        <div className="App">
            <header className="App-header">
                <h1>🤖 The Three-Mode AI Meme Generator</h1>
                <nav className="main-nav">
                    <button onClick={() => setMode('mode1')} className={mode === 'mode1' ? 'active' : ''}>Mode 1: Text-to-Meme</button>
                    <button onClick={() => setMode('mode2')} className={mode === 'mode2' ? 'active' : ''}>Mode 2: Image-to-Meme</button>
                    <button onClick={() => setMode('mode3')} className={mode === 'mode3' ? 'active' : ''}>Mode 3: AI Layout</button>
                </nav>
            </header>
            <main>
                {renderModule()}
            </main>
        </div>
    );
}

export default App;
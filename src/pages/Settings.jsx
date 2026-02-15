import React, { useState, useEffect } from 'react';
import './Settings.css';
import { api } from '../services/api';

const Settings = () => {
    const [apiKey, setApiKey] = useState(localStorage.getItem('tt_api_key') || 'fZBMlA_WuLZn5a5jgKJotzJm4TItHbbgHQZFfmX5d4Q');
    const [saved, setSaved] = useState(false);
    const [testStatus, setTestStatus] = useState(null);
    const [balance, setBalance] = useState(null);

    useEffect(() => {
        const fetchBalance = async () => {
            try {
                const data = await api.getBalance();
                if (data.available_minutes !== undefined) {
                    setBalance(data.available_minutes);
                }
            } catch (err) {
                console.error("Failed to fetch balance", err);
            }
        };
        fetchBalance();
    }, []);

    const handleSave = () => {
        localStorage.setItem('tt_api_key', apiKey);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const testConnection = async () => {
        setTestStatus('testing');
        console.log('Testing connection with API Key:', apiKey.substring(0, 5) + '...');
        try {
            const response = await fetch('/api/public/test', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ input: 'check' })
            });

            console.log('Response Status:', response.status);
            const data = await response.json();
            console.log('Response Data:', data);

            if (data.message && data.message.includes('valid')) {
                setTestStatus('success');
            } else {
                setTestStatus('error');
            }
        } catch (err) {
            console.error('Fetch Error:', err);
            setTestStatus('error');
        }
    };

    return (
        <div className="settings-page">
            <header className="settings-header">
                <h1>Application <span className="gradient-text">Settings</span></h1>
                <p>Configure your ToughTongue AI integration and preferences.</p>
            </header>

            <div className="settings-content glass">
                <div className="settings-section">
                    <h3>Wallet & Billing</h3>
                    <div className="balance-card glass">
                        <span className="balance-label">Available Minutes</span>
                        <div className="balance-amount">
                            {balance !== null ? `${balance.toFixed(1)} mins` : 'Loading...'}
                        </div>
                    </div>
                </div>

                <section className="settings-section">
                    <h3>🔑 API Configuration</h3>
                    <div className="input-group">
                        <label>ToughTongue Public API Key</label>
                        <div className="input-with-button">
                            <input
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="Enter your API key..."
                            />
                            <button className="glow-btn" onClick={handleSave}>
                                {saved ? '✅ Saved' : 'Save Key'}
                            </button>
                        </div>
                        <button
                            className={`test-btn ${testStatus || ''}`}
                            onClick={testConnection}
                            disabled={testStatus === 'testing'}
                        >
                            {testStatus === 'testing' ? 'Testing...' :
                                testStatus === 'success' ? '✅ Connection Valid' :
                                    testStatus === 'error' ? '❌ Connection Failed' : 'Test Connection'}
                        </button>
                        <p className="input-hint">This key is used to authenticate your multimodal sessions.</p>
                    </div>
                </section>

                <section className="settings-section">
                    <h3>🎙️ Audio & Video</h3>
                    <div className="toggle-group">
                        <div className="toggle-item">
                            <span>Enable Echo Cancellation</span>
                            <input type="checkbox" defaultChecked />
                        </div>
                        <div className="toggle-item">
                            <span>Auto-start Recording</span>
                            <input type="checkbox" />
                        </div>
                    </div>
                </section>

                <section className="settings-section">
                    <h3>🛡️ Data & Privacy</h3>
                    <p className="privacy-text">
                        Your practice data is stored locally. We only send audio/transcripts to ToughTongue AI for real-time processing during active sessions.
                    </p>
                </section>
            </div>
        </div>
    );
};

export default Settings;

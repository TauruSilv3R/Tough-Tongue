import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './Interview.css';
import { api } from '../services/api';

const Interview = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [embedUrl, setEmbedUrl] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const handleMessage = (event) => {
            // Step 3.3: Listening for Session Events
            // Detect when the AI finishes the interview
            if (event.data && event.data.type === 'TT_SESSION_ENDED') {
                console.log("Session completed successfully");
                // The interactor is finished. Move user to history to see their score.
                navigate('/history');
            }
        };

        window.addEventListener('message', handleMessage);

        const initializeSession = async () => {
            // Reset state for new scenario
            setLoading(true);
            setError('');

            try {
                const tokenRes = await api.createAccessToken(id);
                if (tokenRes.token) {
                    const baseUrl = `https://app.toughtongueai.com/embed/${id}`;
                    const params = new URLSearchParams({
                        scenarioAccessToken: tokenRes.token,
                        userName: 'Candidate',
                        userEmail: 'candidate@example.com',
                        hidePoweredBy: 'true'
                    });
                    setEmbedUrl(`${baseUrl}?${params.toString()}`);
                } else {
                    setEmbedUrl(`https://app.toughtongueai.com/embed/basic/${id}?hidePoweredBy=true`);
                }
            } catch (err) {
                console.error("Session init failed", err);
                setError('Connection failed. Please check your API key.');
            } finally {
                setLoading(false);
            }
        };

        initializeSession();

        return () => window.removeEventListener('message', handleMessage);
    }, [id, navigate]);

    if (loading) {
        return (
            <div className="loading-view">
                <div className="pulse-logo">TT AI</div>
                <p>Initializing Multimodal Interviewer...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-view glass">
                <h2>Connection Error</h2>
                <p>{error}</p>
                <button className="glow-btn" onClick={() => navigate('/settings')}>Go to Settings</button>
            </div>
        );
    }

    return (
        <div className="interview-page">
            <div className="interview-layout">
                <div className="interview-top-bar glass">
                    <div className="session-info">
                        <span className="live-dot"></span>
                        <span className="role-title">Multimodal Session</span>
                    </div>
                    <button className="exit-btn" onClick={() => navigate('/')}>Exit to Dashboard</button>
                </div>

                <div className="embed-container">
                    <iframe
                        src={embedUrl}
                        title="ToughTongue AI Interview"
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        allow="microphone"
                        className="tt-embed-iframe"
                    ></iframe>
                </div>
            </div>
        </div>
    );
};

export default Interview;

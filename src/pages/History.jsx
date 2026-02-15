import React, { useState, useEffect } from 'react';
import './History.css';
import { api } from '../services/api';

const History = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadHistory = async () => {
        setLoading(true);
        try {
            const data = await api.getSessionsV2({ is_org: false });
            const formatted = (data.sessions || []).map(s => ({
                id: s.id,
                title: s.scenario_name || 'Interview Session',
                date: new Date(s.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                score: s.evaluation_score !== null && s.evaluation_score !== undefined ? s.evaluation_score : '--',
                status: (s.evaluation_score === null || s.evaluation_score === undefined) ? 'Processing' : (s.evaluation_score >= 80 ? 'Excellent' : (s.evaluation_score >= 60 ? 'Completed' : 'Needs Work')),
                feedback: s.evaluation_note || 'AI is currently analyzing your performance. This usually takes 1-2 minutes...',
                duration: s.duration_minutes || 0,
                analytics_url: s.analytics_url
            }));
            setHistory(formatted);
        } catch (err) {
            console.error("Failed to load history", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, []);

    if (loading) return <div className="loading-state">Syncing your progress...</div>;

    return (
        <div className="history-page">
            <header className="history-header">
                <div>
                    <h1>Your <span className="gradient-text">Progress</span></h1>
                    <p>Review your past performance and see how you've improved.</p>
                </div>
                <button className="outline-btn refresh-btn" onClick={() => loadHistory()}>🔄 Sync Scores</button>
            </header>

            <div className="history-list">
                {history.length === 0 ? (
                    <div className="empty-state glass">
                        <p>No interview sessions found. Start a practice session to see your results!</p>
                    </div>
                ) : (
                    history.map((item) => (
                        <div key={item.id} className="history-item glass">
                            <div className="history-info">
                                <h3>{item.title}</h3>
                                <span className="history-date">{item.date} • {item.duration.toFixed(1)} mins</span>
                            </div>
                            <div className="history-stats">
                                <div className="score-circle">
                                    <span className="score-value">{item.score}</span>
                                    <span className="score-total">/100</span>
                                </div>
                                <div className="history-status">
                                    <span className={`status-tag ${item.status.toLowerCase().replace(' ', '-')}`}>
                                        {item.status}
                                    </span>
                                </div>
                            </div>
                            <div className="history-feedback">
                                <p>{item.feedback}</p>
                            </div>
                            {item.analytics_url && (
                                <a href={item.analytics_url} target="_blank" rel="noopener noreferrer" className="review-btn-link">
                                    Review Full Analysis
                                </a>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default History;

import React, { useState, useEffect, useRef } from 'react';
import './Dashboard.css';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const Dashboard = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [scenarios, setScenarios] = useState([]);
    const [analytics, setAnalytics] = useState({ total_sessions: 0, avg_score: 0, total_minutes: 0 });
    const [showModal, setShowModal] = useState(false);
    const [showEmbedModal, setShowEmbedModal] = useState(false);
    const [embedCode, setEmbedCode] = useState('');
    const [editMode, setEditMode] = useState(false);
    const [newScenario, setNewScenario] = useState({
        name: '', description: '', ai_instructions: '', initial_message: '', difficulty: 'Medium',
        voice: 'Default', language: 'Default', transcription_language: 'Default', start_sound: 'Blip',
        live_avatar_id: '',
        ai_model: 'Galaxy Medium',
        scenario_type: 'Default',
        user_instructions: '',
        enable_memory: false,
        analysis_email: '',
        eval_target: '',
        auto_analysis: true,
        auto_submit: false,
        email_results: false,
        email_transcript: false,
        is_public: false,
        custom_rubrik: false,
        rubrik_type: 'text',
        rubrik_text: '',
        context_type: 'pdf',
        context_url: '',
        context_youtube: '',
        tools: {
            end_session: { enabled: true, delay: 15, auto_add: true },
            cards: { enabled: true, auto_add: false },
            pdf_upload: { enabled: false },
            whiteboard: { enabled: false },
            mcq: { enabled: true, auto_add: false },
            mermaid: { enabled: false },
            google_slides: { enabled: false },
            image_gen: { enabled: true, auto_add: false },
            timer: { enabled: false },
            notepad: { enabled: true, auto_add: false },
            emoji: { enabled: false },
            gmail: { enabled: false },
            calendar: { enabled: false }
        }
    });
    const [creating, setCreating] = useState(false);
    const [fullScreenPrompt, setFullScreenPrompt] = useState(false);
    const [activeMainTab, setActiveMainTab] = useState('Scenarios');
    const [collections, setCollections] = useState([]);
    const [coaches, setCoaches] = useState([]);
    const fileInputRef = useRef(null);
    const rubrikFileRef = useRef(null);

    const loadData = async () => {
        setLoading(true);
        try {
            // Fetch everything
            const [featuredData, personalData, collectionsData] = await Promise.all([
                api.getFeaturedScenarios(),
                api.getScenarios(),
                api.getCollections()
            ]);

            const allScenarios = [...(personalData?.scenarios || []), ...(featuredData?.scenarios || [])];

            // 1. Filter Pure Scenarios (Not courses, not coaches)
            const pureScenarios = allScenarios.filter(s => !s.is_course && !s.is_coach);
            const uniqueScenarios = Array.from(new Map(pureScenarios.map(item => [item.id, item])).values());

            setScenarios(uniqueScenarios.map(s => ({
                id: s.id,
                title: s.name,
                company: (s.description || '').substring(0, 60) + '...',
                duration: 'Dynamic',
                difficulty: s.difficulty || 'Pro',
                category: s.is_public ? 'Public' : 'Private',
                icon: s.is_public ? '🌐' : '🔒',
                pro: true,
                raw: s
            })));

            // 2. Filter Coaches
            const coachScenarios = allScenarios.filter(s => s.is_coach);
            const uniqueCoaches = Array.from(new Map(coachScenarios.map(item => [item.id, item])).values());
            setCoaches(uniqueCoaches);

            // 3. Collections (Main Courses)
            setCollections(collectionsData?.collections || []);

            // 4. Update Analytics
            const analyticsData = await api.getAnalyticsV2({ is_org: false });
            const stats = (analyticsData?.scenarios || []).reduce((acc, curr) => ({
                total_sessions: acc.total_sessions + (curr.total_sessions || 0),
                total_score: acc.total_score + ((curr.avg_score || 0) * (curr.total_sessions || 1)),
                total_minutes: acc.total_minutes + (curr.total_minutes || 0)
            }), { total_sessions: 0, total_score: 0, total_minutes: 0 });

            setAnalytics({
                total_sessions: stats.total_sessions,
                avg_score: stats.total_sessions > 0 ? Math.round(stats.total_score / stats.total_sessions) : 0,
                total_minutes: Math.round(stats.total_minutes)
            });

        } catch (err) {
            console.error("Dashboard data fetch failed", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            // Step 2: Create & Update Scenarios
            // The API expects scenario_id for updates
            console.log("Saving scenario:", newScenario);
            await api.saveScenario(newScenario);

            setNewScenario({
                name: '', description: '', ai_instructions: '', initial_message: '', difficulty: 'Medium',
                voice: 'Default', language: 'Default', transcription_language: 'Default', start_sound: 'Blip',
                live_avatar_id: '',
                ai_model: 'Galaxy Medium',
                scenario_type: 'Default',
                user_instructions: '',
                enable_memory: false,
                analysis_email: '',
                eval_target: '',
                auto_analysis: true,
                auto_submit: false,
                email_results: false,
                email_transcript: false,
                is_public: false,
                custom_rubrik: false,
                rubrik_type: 'text',
                rubrik_text: '',
                context_type: 'pdf',
                context_url: '',
                context_youtube: '',
                tools: {
                    end_session: { enabled: true, delay: 15, auto_add: true },
                    cards: { enabled: true, auto_add: false },
                    pdf_upload: { enabled: false },
                    whiteboard: { enabled: false },
                    mcq: { enabled: true, auto_add: false },
                    mermaid: { enabled: false },
                    google_slides: { enabled: false },
                    image_gen: { enabled: true, auto_add: false },
                    timer: { enabled: false },
                    notepad: { enabled: true, auto_add: false },
                    emoji: { enabled: false },
                    gmail: { enabled: false },
                    calendar: { enabled: false }
                }
            });
            setShowModal(false);
            setEditMode(false);
            loadData(); // Success: Reload the list
        } catch (err) {
            console.error("Save failed", err);
            alert("Action failed. Check your API key or scenario fields.");
        } finally {
            setCreating(false);
        }
    };

    const openEdit = (scenario, e) => {
        e.stopPropagation();
        setEditMode(true);
        setNewScenario({
            scenario_id: scenario.raw.id, // Required for updates
            name: scenario.raw.name,
            description: scenario.raw.description,
            ai_instructions: scenario.raw.ai_instructions || '',
            initial_message: scenario.raw.initial_message || '',
            difficulty: scenario.raw.difficulty || 'Medium',
            voice: scenario.raw.voice || 'Default',
            language: scenario.raw.language || 'Default',
            transcription_language: scenario.raw.transcription_language || 'Default',
            start_sound: scenario.raw.start_sound || 'Blip',
            live_avatar_id: scenario.raw.live_avatar_id || '',
            ai_model: scenario.raw.ai_model || 'Galaxy Medium',
            scenario_type: scenario.raw.scenario_type || 'Default',
            user_instructions: scenario.raw.user_instructions || '',
            enable_memory: scenario.raw.enable_memory || false,
            analysis_email: scenario.raw.analysis_email || '',
            eval_target: scenario.raw.eval_target || '',
            auto_analysis: scenario.raw.auto_analysis !== undefined ? scenario.raw.auto_analysis : true,
            auto_submit: scenario.raw.auto_submit || false,
            email_results: scenario.raw.email_results || false,
            email_transcript: scenario.raw.email_transcript || false,
            is_public: scenario.raw.is_public || false,
            custom_rubrik: scenario.raw.custom_rubrik || false,
            rubrik_type: scenario.raw.rubrik_type || 'text',
            rubrik_text: scenario.raw.rubrik_text || '',
            context_type: scenario.raw.context_type || 'pdf',
            context_url: scenario.raw.context_url || '',
            context_youtube: scenario.raw.context_youtube || '',
            tools: scenario.raw.tools || {
                end_session: { enabled: true, delay: 15, auto_add: true },
                cards: { enabled: true, auto_add: false },
                pdf_upload: { enabled: false },
                whiteboard: { enabled: false },
                mcq: { enabled: true, auto_add: false },
                mermaid: { enabled: false },
                google_slides: { enabled: false },
                image_gen: { enabled: true, auto_add: false },
                timer: { enabled: false },
                notepad: { enabled: true, auto_add: false },
                emoji: { enabled: false },
                gmail: { enabled: false },
                calendar: { enabled: false }
            }
        });
        setShowModal(true);
    };

    const openCreate = () => {
        setEditMode(false);
        setNewScenario({
            name: '', description: '', ai_instructions: '', initial_message: '', difficulty: 'Medium',
            voice: 'Default', language: 'Default', transcription_language: 'Default', start_sound: 'Blip',
            live_avatar_id: '',
            ai_model: 'Galaxy Medium',
            scenario_type: 'Default',
            user_instructions: '',
            enable_memory: false,
            analysis_email: '',
            eval_target: '',
            auto_analysis: true,
            auto_submit: false,
            email_results: false,
            email_transcript: false,
            is_public: false,
            custom_rubrik: false,
            rubrik_type: 'text',
            rubrik_text: '',
            context_type: 'pdf',
            context_url: '',
            context_youtube: '',
            tools: {
                end_session: { enabled: true, delay: 15, auto_add: true },
                cards: { enabled: true, auto_add: false },
                pdf_upload: { enabled: false },
                whiteboard: { enabled: false },
                mcq: { enabled: true, auto_add: false },
                mermaid: { enabled: false },
                google_slides: { enabled: false },
                image_gen: { enabled: true, auto_add: false },
                timer: { enabled: false },
                notepad: { enabled: true, auto_add: false },
                emoji: { enabled: false },
                gmail: { enabled: false },
                calendar: { enabled: false }
            }
        });
        setShowModal(true);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            alert(`File "${file.name}" selected as context.`);
            // In real app, you'd upload here
        }
    };

    const generateEmbed = async (scenario, e) => {
        e.stopPropagation();
        setLoading(true);
        try {
            // Step 3.1: Generate Access Token
            const tokenRes = await api.createAccessToken(scenario.id);
            const token = tokenRes.token;

            // Step 3.2: Construct Embed URL
            const embedUrl = `https://app.toughtongueai.com/embed/basic/${scenario.id}?scenarioAccessToken=${token}`;
            const iframeCode = `<iframe 
  src="${embedUrl}" 
  width="100%" 
  height="600px" 
  frameborder="0" 
  allow="microphone"
></iframe>`;

            setEmbedCode(iframeCode);
            setShowEmbedModal(true);
        } catch (err) {
            console.error("Embed failed", err);
            alert("Failed to generate embed code.");
        } finally {
            setLoading(false);
        }
    };

    const categories = ['All', 'Public', 'Private'];

    const filteredScenarios = scenarios.filter(s =>
        (filter === 'All' || s.category === filter) &&
        (s.title?.toLowerCase().includes(search.toLowerCase()) || s.company?.toLowerCase().includes(search.toLowerCase()))
    );

    if (loading) return <div className="loading-state">Loading your dashboard...</div>;

    const mainTabs = [
        { id: 'Scenarios', label: 'Scenarios', icon: '✨' },
        { id: 'Course', label: 'Course', icon: '📖' },
        { id: 'Coach', label: 'Coach', icon: '👥' },
        { id: 'Guide', label: 'Creator Guide', icon: '📚', action: () => navigate('/guide') }
    ];

    return (
        <div className="dashboard-layout">
            <aside className="dashboard-sidebar">
                <div className="sidebar-nav">
                    {mainTabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`sidebar-item ${activeMainTab === tab.id ? 'active' : ''}`}
                            onClick={() => tab.action ? tab.action() : setActiveMainTab(tab.id)}
                        >
                            <span className="sidebar-icon">{tab.icon}</span>
                            <span className="sidebar-label">{tab.label}</span>
                        </button>
                    ))}
                </div>
            </aside>

            <div className="dashboard-main-content">
                <header className="dashboard-header">
                    <div>
                        <h1>ToughTongue <span className="gradient-text">{activeMainTab}</span></h1>
                        <p>Explore all the available {activeMainTab.toLowerCase()} from ToughTongue.</p>
                    </div>
                    {activeMainTab === 'Scenarios' && (
                        <button className="glow-btn create-btn" onClick={openCreate}>+ Create Scenario</button>
                    )}
                </header>

                <section className="stats-section">
                    <div className="stat-card glass">
                        <span className="stat-value">{analytics.total_sessions}</span>
                        <span className="stat-label">Total Sessions</span>
                    </div>
                    <div className="stat-card glass">
                        <span className="stat-value">{analytics.avg_score}%</span>
                        <span className="stat-label">Average Score</span>
                    </div>
                    <div className="stat-card glass">
                        <span className="stat-value">{analytics.total_minutes}m</span>
                        <span className="stat-label">Practice Minutes</span>
                    </div>
                </section>

                <div className="filter-bar">
                    <div className="search-box glass">
                        <input
                            type="text"
                            placeholder="Search roles or companies..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="category-filters">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                className={`filter-btn ${filter === cat ? 'active' : ''}`}
                                onClick={() => setFilter(cat)}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                <section className="scenarios-grid">
                    {activeMainTab === 'Scenarios' && filteredScenarios.map((scenario) => (
                        <div key={scenario.id} className="scenario-card glass" onClick={() => navigate(`/interview/${scenario.id}`)}>
                            <div className="card-top">
                                <span className="category-tag">{scenario.category}</span>
                                <div className="card-actions">
                                    {scenario.raw && (
                                        <>
                                            <button className="icon-btn" onClick={(e) => openEdit(scenario, e)} title="Edit Configuration">✏️</button>
                                            <button className="icon-btn" onClick={(e) => generateEmbed(scenario, e)} title="Get Embed Code">🔗</button>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="scenario-icon">{scenario.icon}</div>
                            <h3>{scenario.title}</h3>
                            <p className="scenario-company">{scenario.company}</p>
                            <div className="card-footer">
                                <span className="duration">⏱️ {scenario.duration}</span>
                                <button className="start-btn glow-btn">Start Practice</button>
                            </div>
                        </div>
                    ))}

                    {activeMainTab === 'Course' && collections.map((course) => (
                        <div key={course.id} className="scenario-card glass course-card" onClick={() => {/* Navigate to course */ }}>
                            <div className="card-top">
                                <span className="category-tag">Course</span>
                            </div>
                            <div className="scenario-icon">📖</div>
                            <h3>{course.name}</h3>
                            <p className="scenario-company">{course.description || 'Comprehensive learning module'}</p>
                            <div className="card-footer">
                                <span className="duration">📦 {course.scenarios?.length || 0} Scenarios</span>
                                <button className="start-btn glow-btn">View Course</button>
                            </div>
                        </div>
                    ))}

                    {activeMainTab === 'Coach' && coaches.map((coach) => (
                        <div key={coach.id} className="scenario-card glass coach-card" onClick={() => navigate(`/interview/${coach.id}`)}>
                            <div className="card-top">
                                <span className="category-tag">AI Coach</span>
                            </div>
                            <div className="scenario-icon">👥</div>
                            <h3>{coach.name}</h3>
                            <p className="scenario-company">{coach.description || 'AI Mentorship & Guidance'}</p>
                            <div className="card-footer">
                                <span className="duration">🧠 Active Mentor</span>
                                <button className="start-btn glow-btn">Start Session</button>
                            </div>
                        </div>
                    ))}
                    {activeMainTab === 'Coach' && coaches.length === 0 && (
                        <div className="empty-state glass">
                            <span className="huge-icon">👥</span>
                            <h3>Personalized Coaching</h3>
                            <p>One-on-one sessions and AI mentors coming soon.</p>
                        </div>
                    )}
                </section>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content glass">
                        <h2>{editMode ? 'Update' : 'Create New'} <span className="gradient-text">Scenario</span></h2>
                        <form onSubmit={handleSave}>
                            <div className="form-group">
                                <label>Scenario Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Senior Backend Engineer"
                                    value={newScenario.name}
                                    onChange={e => setNewScenario({ ...newScenario, name: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Short Description</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Google Cloud Platform focus"
                                    value={newScenario.description}
                                    onChange={e => setNewScenario({ ...newScenario, description: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Initial Greeting</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Hello! I'm Sarah from HR. Ready to start?"
                                    value={newScenario.initial_message}
                                    onChange={e => setNewScenario({ ...newScenario, initial_message: e.target.value })}
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group flex-1">
                                    <label>AI Model ℹ️</label>
                                    <select
                                        className="glass-select"
                                        value={newScenario.ai_model}
                                        onChange={e => setNewScenario({ ...newScenario, ai_model: e.target.value })}
                                    >
                                        <option value="Galaxy Medium">Galaxy Medium (Recommended)</option>
                                        <option value="Ocean Medium Stable">Ocean Medium Stable</option>
                                        <option value="Landmass">Landmass</option>
                                    </select>
                                </div>
                                <div className="form-group flex-1">
                                    <label>Scenario Type ℹ️</label>
                                    <select
                                        className="glass-select"
                                        value={newScenario.scenario_type}
                                        onChange={e => setNewScenario({ ...newScenario, scenario_type: e.target.value })}
                                    >
                                        <option value="Default">Default</option>
                                        <option value="Quiz">Quiz</option>
                                        <option value="Super Agent">Super Agent</option>
                                        <option value="Composite">Composite</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Complexity Level</label>
                                <select
                                    className="glass-select"
                                    value={newScenario.difficulty}
                                    onChange={e => setNewScenario({ ...newScenario, difficulty: e.target.value })}
                                >
                                    <option value="Easy">Entry Level (Gentle)</option>
                                    <option value="Medium">Professional (Balanced)</option>
                                    <option value="Hard">Executive (Stress Test)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <div className="label-with-action">
                                    <label>AI Instructions (Prompt) ℹ️</label>
                                    <span className="full-screen-link" onClick={() => setFullScreenPrompt(true)}>⛶ Full Screen</span>
                                </div>
                                <textarea
                                    required
                                    rows="6"
                                    placeholder="Define the AI's personality, tone, and conversation agenda. Include: 1) Role & tone, 2) Conversation flow, 3) How to end the session."
                                    value={newScenario.ai_instructions}
                                    onChange={e => setNewScenario({ ...newScenario, ai_instructions: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Instructions for Users</label>
                                <textarea
                                    rows="2"
                                    placeholder="Optional: Briefly describe the goals and tasks for the users."
                                    value={newScenario.user_instructions}
                                    onChange={e => setNewScenario({ ...newScenario, user_instructions: e.target.value })}
                                />
                            </div>

                            <div className="toggle-row">
                                <label className="inline-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={newScenario.is_public}
                                        onChange={e => setNewScenario({ ...newScenario, is_public: e.target.checked })}
                                    />
                                    <span>Make public</span>
                                </label>
                                <label className="inline-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={newScenario.custom_rubrik}
                                        onChange={e => setNewScenario({ ...newScenario, custom_rubrik: e.target.checked })}
                                    />
                                    <span>Custom rubrik</span>
                                </label>
                            </div>

                            {newScenario.custom_rubrik && (
                                <div className="section-container">
                                    <div className="tab-container">
                                        <button
                                            type="button"
                                            className={`tab-btn ${newScenario.rubrik_type === 'text' ? 'active' : ''}`}
                                            onClick={() => setNewScenario({ ...newScenario, rubrik_type: 'text' })}
                                        >Text</button>
                                        <button
                                            type="button"
                                            className={`tab-btn ${newScenario.rubrik_type === 'pdf' ? 'active' : ''}`}
                                            onClick={() => setNewScenario({ ...newScenario, rubrik_type: 'pdf' })}
                                        >📄 PDF</button>
                                    </div>

                                    <div className="context-content">
                                        {newScenario.rubrik_type === 'text' ? (
                                            <textarea
                                                className="glass-textarea"
                                                placeholder="Enter rubrik criteria..."
                                                value={newScenario.rubrik_text}
                                                onChange={e => setNewScenario({ ...newScenario, rubrik_text: e.target.value })}
                                            />
                                        ) : (
                                            <div className="context-upload-zone" onClick={() => rubrikFileRef.current.click()}>
                                                <span>📄 Upload PDF context</span>
                                                <input
                                                    type="file"
                                                    ref={rubrikFileRef}
                                                    style={{ display: 'none' }}
                                                    accept=".pdf"
                                                    onChange={(e) => alert(`Rubrik file "${e.target.files[0]?.name}" selected.`)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="section-container">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '14px', color: '#22d3ee' }}>
                                    <span>📤</span> Additional Context for AI
                                </label>
                                <div className="tab-container">
                                    <button
                                        type="button"
                                        className={`tab-btn ${newScenario.context_type === 'pdf' ? 'active' : ''}`}
                                        onClick={() => setNewScenario({ ...newScenario, context_type: 'pdf' })}
                                    >📄 PDF</button>
                                    <button
                                        type="button"
                                        className={`tab-btn ${newScenario.context_type === 'url' ? 'active' : ''}`}
                                        onClick={() => setNewScenario({ ...newScenario, context_type: 'url' })}
                                    >🔗 URL</button>
                                    <button
                                        type="button"
                                        className={`tab-btn ${newScenario.context_type === 'youtube' ? 'active' : ''}`}
                                        onClick={() => setNewScenario({ ...newScenario, context_type: 'youtube' })}
                                    >📺 YouTube</button>
                                </div>

                                <div className="context-content">
                                    {newScenario.context_type === 'pdf' && (
                                        <div className="context-upload-zone" onClick={() => fileInputRef.current.click()}>
                                            <span>📄 Upload PDF context</span>
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                style={{ display: 'none' }}
                                                accept=".pdf"
                                                onChange={handleFileUpload}
                                            />
                                        </div>
                                    )}

                                    {newScenario.context_type === 'url' && (
                                        <input
                                            type="url"
                                            placeholder="Paste URL + Enter ↵"
                                            className="glass-input"
                                            value={newScenario.context_url}
                                            onChange={e => setNewScenario({ ...newScenario, context_url: e.target.value })}
                                        />
                                    )}

                                    {newScenario.context_type === 'youtube' && (
                                        <textarea
                                            className="glass-textarea"
                                            placeholder="Paste YouTube URL + Enter ↵"
                                            value={newScenario.context_youtube}
                                            onChange={e => setNewScenario({ ...newScenario, context_youtube: e.target.value })}
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="appearance-section glass">
                                <h3>🎨 Appearance (Optional)</h3>

                                <div className="form-row">
                                    <div className="form-group flex-1">
                                        <label>Voice</label>
                                        <select
                                            className="glass-select"
                                            value={newScenario.voice}
                                            onChange={e => setNewScenario({ ...newScenario, voice: e.target.value })}
                                        >
                                            <option value="Default">Default Voice</option>
                                            <option value="Aoede">Warm Female (Aoede)</option>
                                            <option value="Charon">Deep Male (Charon)</option>
                                            <option value="Fenrir">Strong Male (Fenrir)</option>
                                            <option value="Leda">Gentle Female (Leda)</option>
                                        </select>
                                    </div>
                                    <div className="form-group flex-1">
                                        <label>Start Sound</label>
                                        <select
                                            className="glass-select"
                                            value={newScenario.start_sound}
                                            onChange={e => setNewScenario({ ...newScenario, start_sound: e.target.value })}
                                        >
                                            <option value="Blip">Countdown with Blip (3-2-1)</option>
                                            <option value="Ringtone">Ringtone</option>
                                            <option value="Click">Click</option>
                                            <option value="None">No Sound</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group flex-1">
                                        <label>Interaction Language</label>
                                        <select
                                            className="glass-select"
                                            value={newScenario.language}
                                            onChange={e => setNewScenario({ ...newScenario, language: e.target.value })}
                                        >
                                            <option value="Default">Default (English)</option>
                                            <option value="en-US">English (US)</option>
                                            <option value="en-IN">English (India)</option>
                                            <option value="de-DE">German</option>
                                            <option value="fr-FR">French</option>
                                        </select>
                                    </div>
                                    <div className="form-group flex-1">
                                        <label>Transcription</label>
                                        <select
                                            className="glass-select"
                                            value={newScenario.transcription_language}
                                            onChange={e => setNewScenario({ ...newScenario, transcription_language: e.target.value })}
                                        >
                                            <option value="Default">Default (Multilingual)</option>
                                            <option value="en">English Only</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="avatar-selection">
                                    <label>Choose Live Avatar</label>
                                    <div className="avatar-grid">
                                        {['Karthik', 'Sheela', 'Amelia', 'Sam', 'Raj', 'Sara', 'Jack'].map(name => (
                                            <div
                                                key={name}
                                                className={`avatar-item ${newScenario.live_avatar_id === name ? 'selected' : ''}`}
                                                onClick={() => setNewScenario({ ...newScenario, live_avatar_id: name })}
                                            >
                                                <div className="avatar-img-placeholder">👤</div>
                                                <span>{name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="memory-section glass">
                                <h3>🧠 Memory (Optional)</h3>
                                <div className="info-banner blue">
                                    AI will remember previous conversations and build context over time.
                                </div>
                                <label className="checkbox-item">
                                    <input
                                        type="checkbox"
                                        checked={newScenario.enable_memory}
                                        onChange={e => setNewScenario({ ...newScenario, enable_memory: e.target.checked })}
                                    />
                                    <div className="checkbox-content">
                                        <span className="checkbox-label">Enable memory capabilities</span>
                                        <span className="checkbox-desc">AI will remember previous conversations with this user</span>
                                    </div>
                                </label>
                            </div>

                            <div className="tools-section glass">
                                <h3>🛠️ Tools Configuration (Optional)</h3>
                                <p className="section-desc">Be selective – too many tools can confuse agents. If you skip "Auto-add tool instructions", add usage hints manually in AI Instructions.</p>

                                <div className="tools-grid-detailed">
                                    {[
                                        { id: 'end_session', label: 'End Session', desc: 'Allow AI to end the conversation' },
                                        { id: 'cards', label: 'Cards', desc: 'Display important information in prominent card format' },
                                        { id: 'pdf_upload', label: 'PDF Upload', desc: 'Allow users to upload PDF documents' },
                                        { id: 'whiteboard', label: 'Whiteboard', desc: 'Interactive whiteboard for visual collaboration' },
                                        { id: 'mcq', label: 'Multiple Choice Questions', desc: 'Display multiple choice questions to users' },
                                        { id: 'mermaid', label: 'Mermaid Diagrams', desc: 'Create visual diagrams using Mermaid syntax' },
                                        { id: 'image_gen', label: 'Image Generation', desc: 'Generate images using AI based on text descriptions' },
                                        { id: 'notepad', label: 'Notepad', desc: 'Interactive notepad with syntax highlighting' },
                                        { id: 'timer', label: 'Timer', desc: 'Set timers that run in the background' },
                                        { id: 'google_slides', label: 'Google Slides', desc: 'Display specific slides from a presentation' },
                                        { id: 'emoji', label: 'Emoji Reactions', desc: 'Display floating emoji reactions' },
                                        { id: 'gmail', label: 'Gmail Integration', desc: 'Send, receive and manage emails' }
                                    ].map(tool => (
                                        <div key={tool.id} className="tool-card-detailed">
                                            <div className="tool-header">
                                                <div className="tool-info">
                                                    <span className="tool-label">{tool.label}</span>
                                                    <span className="tool-desc">{tool.desc}</span>
                                                </div>
                                                <label className="switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={newScenario.tools[tool.id]?.enabled}
                                                        onChange={e => setNewScenario({
                                                            ...newScenario,
                                                            tools: {
                                                                ...newScenario.tools,
                                                                [tool.id]: { ...newScenario.tools[tool.id], enabled: e.target.checked }
                                                            }
                                                        })}
                                                    />
                                                    <span className="slider"></span>
                                                </label>
                                            </div>
                                            {newScenario.tools[tool.id]?.enabled && (
                                                <div className="tool-subfields">
                                                    {tool.id === 'end_session' && (
                                                        <div className="subfield-group">
                                                            <label>Disconnect Delay (seconds)</label>
                                                            <input
                                                                type="number"
                                                                value={newScenario.tools.end_session.delay}
                                                                onChange={e => setNewScenario({
                                                                    ...newScenario,
                                                                    tools: {
                                                                        ...newScenario.tools,
                                                                        end_session: { ...newScenario.tools.end_session, delay: parseInt(e.target.value) }
                                                                    }
                                                                })}
                                                            />
                                                            <p className="hint">Time to wait before disconnecting (1-60 seconds, default: 15)</p>
                                                        </div>
                                                    )}
                                                    {['end_session', 'cards', 'mcq', 'image_gen', 'notepad'].includes(tool.id) && (
                                                        <label className="mini-checkbox">
                                                            <input
                                                                type="checkbox"
                                                                checked={newScenario.tools[tool.id].auto_add}
                                                                onChange={e => setNewScenario({
                                                                    ...newScenario,
                                                                    tools: {
                                                                        ...newScenario.tools,
                                                                        [tool.id]: { ...newScenario.tools[tool.id], auto_add: e.target.checked }
                                                                    }
                                                                })}
                                                            />
                                                            <span>Auto-add tool instructions</span>
                                                        </label>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="analysis-section glass">
                                <h3>📉 Analysis Settings (Optional)</h3>

                                <div className="info-banner orange flex-between">
                                    <div className="banner-text">
                                        <strong>Multimodal Analysis Access</strong><br />
                                        <span>Request access to enable video/audio analysis in session evaluations.</span>
                                    </div>
                                    <button type="button" className="action-btn">Request Access</button>
                                </div>

                                <div className="form-group">
                                    <label>Analysis Report Email</label>
                                    <input
                                        type="text"
                                        placeholder="admin@example.com, manager@example.com"
                                        value={newScenario.analysis_email}
                                        onChange={e => setNewScenario({ ...newScenario, analysis_email: e.target.value })}
                                    />
                                    <p className="field-hint">Analysis reports will be automatically sent to these email(s).</p>
                                </div>

                                <div className="toggles-list">
                                    {[
                                        { id: 'auto_analysis', label: 'Enable automatic analysis', desc: 'Automatically trigger analysis when session ends' },
                                        { id: 'auto_submit', label: 'Enable automatic submission', desc: 'Automatically submit session data without user interaction' },
                                        { id: 'email_results', label: 'Send analysis results via email', desc: 'Email analysis results to admin emails when analysis completes' },
                                        { id: 'email_transcript', label: 'Send transcript via email', desc: 'Email session transcript to admin emails (coming soon)' }
                                    ].map(item => (
                                        <label key={item.id} className="checkbox-item">
                                            <input
                                                type="checkbox"
                                                checked={newScenario[item.id]}
                                                onChange={e => setNewScenario({ ...newScenario, [item.id]: e.target.checked })}
                                            />
                                            <div className="checkbox-content">
                                                <span className="checkbox-label">{item.label}</span>
                                                <span className="checkbox-desc">{item.desc}</span>
                                            </div>
                                        </label>
                                    ))}
                                </div>

                                <div className="form-group">
                                    <label>Evaluation Target (Optional)</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Teacher, Sales Rep, Interviewer"
                                        value={newScenario.eval_target}
                                        onChange={e => setNewScenario({ ...newScenario, eval_target: e.target.value })}
                                    />
                                    <p className="field-hint">For multi-participant sessions: specify which participant to evaluate</p>
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="outline-btn" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="glow-btn" disabled={creating}>
                                    {creating ? 'Saving...' : (editMode ? 'Update Scenario' : 'Create Scenario')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showEmbedModal && (
                <div className="modal-overlay">
                    <div className="modal-content glass embed-modal">
                        <h2>Embed <span className="gradient-text">Configuration</span></h2>
                        <p className="modal-desc">Copy this code to embed this conversation directly into your website or app.</p>
                        <div className="code-block">
                            <pre>{embedCode}</pre>
                            <button className="copy-btn" onClick={() => {
                                navigator.clipboard.writeText(embedCode);
                                alert("Copied to clipboard!");
                            }}>Copy Code</button>
                        </div>
                        <div className="modal-actions">
                            <button className="glow-btn" onClick={() => setShowEmbedModal(false)}>Done</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Full Screen Prompt Modal */}
            {fullScreenPrompt && (
                <div className="modal-overlay" style={{ zIndex: 1100 }}>
                    <div className="modal-content full-screen-prompt glass">
                        <div className="modal-header-actions" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ margin: 0 }}>System Prompt</h2>
                            <button
                                className="close-prompt"
                                onClick={() => setFullScreenPrompt(false)}
                                style={{ background: 'rgba(255,255,255,0.05)', color: 'white', padding: '8px 12px', borderRadius: '50%' }}
                            >✕</button>
                        </div>
                        <textarea
                            className="full-prompt-area"
                            autoFocus
                            style={{ width: '100%', height: 'calc(100vh - 300px)', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '12px', color: 'white', padding: '20px', fontSize: '16px', lineHeight: '1.6', outline: 'none', resize: 'none' }}
                            value={newScenario.ai_instructions}
                            onChange={e => setNewScenario({ ...newScenario, ai_instructions: e.target.value })}
                        />
                        <div className="modal-actions" style={{ marginTop: '20px' }}>
                            <button className="glow-btn" onClick={() => setFullScreenPrompt(false)}>Done</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;

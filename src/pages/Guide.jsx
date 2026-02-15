import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import './Guide.css';

const Guide = () => {
    const navigate = useNavigate();

    return (
        <div className="dashboard-layout">
            <aside className="dashboard-sidebar">
                <div className="sidebar-nav">
                    <button className="sidebar-item" onClick={() => navigate('/')}>
                        <span className="sidebar-icon">🏠</span>
                        <span className="sidebar-label">Dashboard</span>
                    </button>
                    <button className="sidebar-item active">
                        <span className="sidebar-icon">📚</span>
                        <span className="sidebar-label">Course Guide</span>
                    </button>
                </div>
            </aside>

            <div className="dashboard-main-content">
                <div className="guide-container glass pulse-border">
                    <header className="guide-header">
                        <h1 className="gradient-text">Create Your Coaching Course</h1>
                        <p className="lead-text">👋 For Coaches & Course Creators. This guide will help you turn your expertise into an engaging AI-enhanced coaching experience.</p>
                    </header>

                    <section className="guide-section">
                        <h2>Introduction</h2>
                        <div className="glass-card mb-4">
                            <p>We're reimagining online coaching by bringing the best of both worlds—human expertise and AI assistance. Think of it as having a dedicated teaching assistant who works alongside you to deliver personalized coaching at scale.</p>
                            <p>Our platform helps you create courses where your students receive your expert guidance and insights, along with an AI assistant that practices with them, answers questions, and simulates real-world scenarios. This transforms traditional one-to-many online coaching into a more personalized, interactive experience.</p>
                            <p>Ready to create your first course? Let's walk through how you can blend your coaching expertise with our AI technology to create engaging, effective learning experiences.</p>
                        </div>
                    </section>

                    <section className="guide-section">
                        <h2>Step-by-Step Guide</h2>

                        <div className="step-card glass">
                            <div className="step-number">1</div>
                            <div className="step-content">
                                <h3>Set Up Your Collection</h3>
                                <p>First, let's create a home for your coaching content:</p>
                                <ul>
                                    <li>Sign in to your Tough Tongue AI coach account</li>
                                    <li>Navigate to the Library section</li>
                                    <li>Click <strong>Create Collection</strong> and provide name, description, and visibility settings.</li>
                                </ul>
                            </div>
                        </div>

                        <div className="step-card glass">
                            <div className="step-number">2</div>
                            <div className="step-content">
                                <h3>Add Your Course Content</h3>
                                <p>Tough Tongue AI lets you add two types of content:</p>
                                <div className="content-types">
                                    <div className="type-item">
                                        <h4>✨ AI Scenarios</h4>
                                        <p>Interactive sessions where AI agent engages your learners. Pick from premade or create custom.</p>
                                    </div>
                                    <div className="type-item">
                                        <h4>🎥 Video Links</h4>
                                        <p>Use URLs from Loom, YouTube, etc. Label them (e.g., "Intro") for your learners.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="step-card glass">
                            <div className="step-number">3</div>
                            <div className="step-content">
                                <h3>Organize Your Content</h3>
                                <p>Reorder items to arrange the learning path precisely. Start with an intro video followed by a practice scenario.</p>
                            </div>
                        </div>

                        <div className="step-card glass">
                            <div className="step-number">4</div>
                            <div className="step-content">
                                <h3>Enhance with Interactive Scenarios</h3>
                                <p>Use <strong>"Create Custom"</strong> to design specific scenarios. Attach PDFs or Docs to give the AI deeper context about your specific teaching methods.</p>
                            </div>
                        </div>
                    </section>

                    <section className="guide-section faq-section">
                        <h2>Frequently Asked Questions</h2>
                        <div className="faq-item glass">
                            <h4>How to write a good quality prompt?</h4>
                            <p>Use "You are ..." to set the role. Define the <strong>Agenda</strong> (list of questions) and <strong>Evaluation Criteria</strong>. Adding context files (PDF/Web) dramatically improves accuracy.</p>
                        </div>
                        <div className="faq-item glass">
                            <h4>What does the final product look like?</h4>
                            <ul className="outcome-list">
                                <li><strong>Full Courses:</strong> Blending your lessons with AI practice.</li>
                                <li><strong>Coaching Packages:</strong> Combination of AI sessions and 1:1 human time.</li>
                                <li><strong>Simulations:</strong> Immersive real-world modules.</li>
                            </ul>
                        </div>
                    </section>

                    <footer className="guide-footer">
                        <button className="glow-btn huge-btn" onClick={() => navigate('/')}>Start Creating Now</button>
                    </footer>
                </div>
            </div>
        </div>
    );
};

export default Guide;

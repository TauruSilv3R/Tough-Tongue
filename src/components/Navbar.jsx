import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
    return (
        <nav className="navbar glass">
            <div className="navbar-content">
                <Link to="/" className="logo">
                    <span className="logo-icon">🗣️</span>
                    <span className="logo-text">ToughTongue <span className="logo-ai">AI</span></span>
                </Link>
                <div className="nav-links">
                    <Link to="/" className="nav-item">Dashboard</Link>
                    <Link to="/history" className="nav-item">History</Link>
                    <Link to="/settings" className="nav-item">Settings</Link>
                    <button className="upgrade-btn">Upgrade</button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

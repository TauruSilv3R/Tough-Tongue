import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Interview from './pages/Interview';
import History from './pages/History';
import Settings from './pages/Settings';
import Guide from './pages/Guide';
import Navbar from './components/Navbar';
import { useLocation } from 'react-router-dom';

function AppContent() {
  const location = useLocation();
  const isInterview = location.pathname.startsWith('/interview');

  return (
    <div className="app-container">
      {!isInterview && <Navbar />}
      <main className={isInterview ? "main-content-full" : "main-content"}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/interview/:id" element={<Interview />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/guide" element={<Guide />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;

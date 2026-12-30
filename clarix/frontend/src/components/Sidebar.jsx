// src/components/Sidebar.jsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './ui';

const NAV_ITEMS = [
  { icon: '🏠', label: 'Home',         path: '/home' },
  { icon: '🚀', label: 'Projects',     path: '/projects' },
  { icon: '👥', label: 'People',       path: '/people' },
  { icon: '🤝', label: 'Mentors',      path: '/mentors' },
  { icon: '📨', label: 'Applications', path: '/applications' },
  { icon: '💬', label: 'Messages',     path: '/messages' },
  { icon: '📅', label: 'Events',       path: '/events' },
  { icon: '👤', label: 'Profile',      path: '/profile' },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        CLA<span style={{ color: 'var(--accent)' }}>RIX</span>
        {user?.college && <div style={{ marginTop: '8px' }}><span className="college-pill">✓ {user.college}</span></div>}
      </div>

      <Link to="/profile" className="sidebar-user" style={{ textDecoration: 'none', color: 'inherit' }}>
        <Avatar user={user} />
        <div className="user-info">
          <div className="user-name">{user?.name || 'Guest'}</div>
          <div className="user-role">{user?.status === 'alumni' ? 'Passout' : 'Student'}{user?.openToMentor ? ' · Mentor' : ''}</div>
        </div>
      </Link>

      <nav className="nav-section">
        <div className="nav-label">Menu</div>
        {NAV_ITEMS.map((item) => (
          <Link key={item.path} to={item.path} className={`nav-item${isActive(item.path) ? ' active' : ''}`}>
            <span className="nav-icon">{item.icon}</span> {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button className="nav-item" style={{ color: 'var(--accent2)' }} onClick={handleLogout}>
          <span className="nav-icon">🚪</span> Log Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

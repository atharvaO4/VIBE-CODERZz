// src/pages/Landing.js
import React from 'react';
import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: '🚀', color: 'purple', title: 'Showcase what you build',
    text: 'Post your projects and startups so everyone on campus can see what you are working on.' },
  { icon: '📨', color: 'green', title: 'Open roles, real teams',
    text: 'List the roles you need, from a frontend dev to a co-founder, and let classmates apply in one click.' },
  { icon: '👥', color: 'red', title: 'Find people by skill',
    text: 'Browse students and passouts from your college by skill, branch and what they are looking for.' },
  { icon: '🤝', color: 'purple', title: 'Mentorship from seniors',
    text: 'Passouts and seniors who are open to mentoring can guide juniors on careers, projects and interviews.' },
  { icon: '✅', color: 'green', title: 'Verified college community',
    text: 'Sign in with your college Google account. You only see people who are really from your campus.' },
  { icon: '📅', color: 'red', title: 'Campus events',
    text: 'Hackathons, workshops and meetups, posted by people from your college.' },
];

const Landing = () => (
  <div id="landing">
    <nav className="landing-nav">
      <div className="logo">CLA<span>RIX</span></div>
      <Link to="/login" className="btn btn-primary">Sign in</Link>
    </nav>

    <section className="hero">
      <div className="hero-tag">✦ The builder network for your campus</div>
      <h1>See what your campus is <em>building</em>.</h1>
      <p>CLARIX connects students and passouts from the same college: showcase projects and startups, join teams, and find mentors, all verified with your college account.</p>
      <div className="hero-btns">
        <Link to="/login" className="btn btn-primary" style={{ fontSize: '16px', padding: '13px 32px' }}>
          Join with your college account →
        </Link>
      </div>
    </section>

    <div className="features">
      {FEATURES.map((f) => (
        <div className="feature-card" key={f.title}>
          <div className={`feature-icon ${f.color}`}>{f.icon}</div>
          <h3>{f.title}</h3>
          <p>{f.text}</p>
        </div>
      ))}
    </div>

    <p style={{ textAlign: 'center', paddingBottom: '32px', fontSize: '13px' }}>
      <Link to="/privacy" style={{ color: 'var(--muted)' }}>Privacy policy</Link>
    </p>
  </div>
);

export default Landing;

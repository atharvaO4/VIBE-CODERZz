// src/pages/Person.js — another member's profile
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPerson, errMsg } from '../services/api';
import ProjectCard from '../components/ProjectCard';
import { Avatar, Chips, ErrorBox, Loading, memberLine } from '../components/ui';

const PersonPage = () => {
  const { id } = useParams();
  const { user: me } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (String(id) === String(me?.id)) { navigate('/profile', { replace: true }); return; }
    setData(null);
    getPerson(id)
      .then(res => setData(res.data))
      .catch(err => setError(errMsg(err, 'Could not load this profile.')));
  }, [id, me?.id, navigate]);

  if (error) return <div className="page-content"><ErrorBox>{error}</ErrorBox><Link to="/people" className="btn btn-secondary">← Back to people</Link></div>;
  if (!data) return <Loading />;

  const { user: u, projects } = data;
  const links = Object.entries(u.links || {}).filter(([, v]) => v);

  return (
    <div>
      <div className="page-header">
        <Link to="/people" className="muted small" style={{ textDecoration: 'none' }}>← People</Link>
      </div>
      <div className="page-content">
        <div className="profile-hero" style={{ flexWrap: 'wrap' }}>
          <Avatar user={u} size={72} />
          <div style={{ flex: 1, minWidth: '220px' }}>
            <h2 style={{ fontSize: '22px' }}>{u.name}</h2>
            <p className="muted" style={{ marginTop: '4px' }}>{memberLine(u)}</p>
            {u.headline && <p style={{ color: 'var(--accent)', marginTop: '6px', fontSize: '14px' }}>{u.headline}</p>}
            <div className="row" style={{ marginTop: '10px', flexWrap: 'wrap', gap: '8px' }}>
              <span className="college-pill">✓ {u.college}</span>
              {u.openToMentor && <span className="badge badge-green">🤝 Open to mentoring</span>}
            </div>
          </div>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <Link to={`/messages?to=${u._id}`} className="btn btn-primary">💬 Message</Link>
            {u.openToMentor && <Link to={`/mentors?request=${u._id}`} className="btn btn-secondary">🤝 Request mentorship</Link>}
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: '24px' }}>
          <div className="card">
            <h3 style={{ marginBottom: '12px', fontSize: '15px' }}>About</h3>
            <p className="muted small" style={{ lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{u.bio || 'No intro yet.'}</p>
            {links.length > 0 && (
              <div className="link-row" style={{ marginTop: '14px' }}>
                {links.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener noreferrer">{k} ↗</a>)}
              </div>
            )}
          </div>
          <div className="card stack">
            <div>
              <h3 style={{ marginBottom: '10px', fontSize: '15px' }}>⚡ Skills</h3>
              {u.skills?.length ? <Chips items={u.skills} /> : <span className="muted small">No skills listed</span>}
            </div>
            <div>
              <h3 style={{ marginBottom: '10px', fontSize: '15px' }}>🔎 Looking for</h3>
              {u.lookingFor?.length ? <Chips items={u.lookingFor} color="green" /> : <span className="muted small">Not specified</span>}
            </div>
          </div>
        </div>

        <div className="section-row"><span className="section-title">🚀 {u.name.split(' ')[0]}'s projects</span></div>
        {projects.length === 0 ? <p className="muted small">No projects posted yet.</p> : (
          <div className="card-grid">{projects.map(p => <ProjectCard key={p._id} p={p} />)}</div>
        )}
      </div>
    </div>
  );
};

export default PersonPage;

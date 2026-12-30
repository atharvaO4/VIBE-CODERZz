// src/pages/People.js — directory of members from your college
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPeople, errMsg } from '../services/api';
import { Avatar, Empty, ErrorBox, Loading, memberLine } from '../components/ui';

const PeoplePage = () => {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState(params.get('q') || '');

  const status = params.get('status') || '';
  const skill  = params.get('skill') || '';
  const mentor = params.get('mentor') === '1';

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    const t = setTimeout(() => { if ((params.get('q') || '') !== q) setParam('q', q.trim()); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getPeople({ q: params.get('q') || undefined, status: status || undefined, skill: skill || undefined, mentor: mentor ? 1 : undefined })
      .then(res => { if (!cancelled) { setPeople(res.data.users || []); setError(''); } })
      .catch(err => { if (!cancelled) setError(errMsg(err, 'Could not load people.')); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [params, status, skill, mentor]);

  return (
    <div>
      <div className="page-header">
        <h2>👥 People at {user?.college}</h2>
        <p>Students and passouts from your college: what they know and what they're up to</p>
      </div>

      <div className="page-content">
        <div className="filter-row">
          <input className="input" placeholder="🔍 Search name, skill, branch, company…" value={q} onChange={e => setQ(e.target.value)} />
          <div className="tab-row">
            {[['', 'Everyone'], ['student', 'Students'], ['alumni', 'Passouts']].map(([v, label]) => (
              <button key={label} className={`tab-btn${status === v ? ' active' : ''}`} onClick={() => setParam('status', v)}>{label}</button>
            ))}
            <button className={`tab-btn${mentor ? ' active' : ''}`} onClick={() => setParam('mentor', mentor ? '' : '1')}>🤝 Mentors</button>
          </div>
          {skill && <button className="badge badge-purple" style={{ border: 'none', cursor: 'pointer', fontSize: '12px', padding: '6px 12px' }} onClick={() => setParam('skill', '')}>Skill: {skill} ✕</button>}
        </div>

        <ErrorBox>{error}</ErrorBox>

        {loading ? <Loading text="Loading people…" /> : people.length === 0 ? (
          <Empty icon="👥">No one matches yet. As more people from {user?.college} join, they'll show up here. Share CLARIX with your friends!</Empty>
        ) : (
          <div className="card-grid">
            {people.map(p => (
              <div className="p-card" key={p._id}>
                <Link to={`/people/${p._id}`} className="row" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <Avatar user={p} size={46} />
                  <div style={{ minWidth: 0 }}>
                    <div className="p-card-title" style={{ fontSize: '16px' }}>{p.name}</div>
                    <div className="muted small">{memberLine(p)}</div>
                  </div>
                </Link>
                {p.headline && <div className="p-card-sub">{p.headline}</div>}
                {p.skills?.length > 0 && (
                  <div className="chips">
                    {p.skills.slice(0, 5).map(s => (
                      <button key={s} className="badge badge-purple" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setParam('skill', s)}>{s}</button>
                    ))}
                    {p.skills.length > 5 && <span className="badge badge-muted">+{p.skills.length - 5}</span>}
                  </div>
                )}
                <div className="p-card-foot">
                  {p.openToMentor ? <span style={{ color: 'var(--accent3)' }}>🤝 Mentor</span> : <span />}
                  <div className="row" style={{ marginLeft: 'auto', gap: '8px' }}>
                    <Link to={`/people/${p._id}`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>View</Link>
                    <Link to={`/messages?to=${p._id}`} className="btn btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }}>💬 Message</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PeoplePage;

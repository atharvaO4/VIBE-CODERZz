// src/pages/Home.js — your college at a glance
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProjects, getPeople, getIncomingApplications, getIncomingReqs, getEvents, getConversations } from '../services/api';
import ProjectCard from '../components/ProjectCard';
import { Avatar, Empty, Loading, memberLine } from '../components/ui';

const Home = () => {
  const { user } = useAuth();
  const [d, setD] = useState(null);

  useEffect(() => {
    const safe = (p, key) => p.then(r => r.data[key] || []).catch(() => []);
    Promise.all([
      safe(getProjects({}), 'projects'),
      safe(getPeople({}), 'users'),
      safe(getIncomingApplications(), 'applications'),
      safe(getIncomingReqs(), 'requests'),
      safe(getEvents(), 'events'),
      safe(getConversations(), 'conversations'),
    ]).then(([projects, people, apps, reqs, events, convos]) => setD({ projects, people, apps, reqs, events, convos }));
  }, []);

  if (!d) return <Loading />;

  const newApps  = d.apps.filter(a => a.status === 'pending').length;
  const newReqs  = d.reqs.filter(r => r.status === 'pending').length;
  const unread   = d.convos.reduce((n, c) => n + (c.unread || 0), 0);
  const hiring   = d.projects.filter(p => (p.roles || []).some(r => r.open));
  const myId     = String(user?.id || user?._id);
  const others   = d.projects.filter(p => String(p.owner?._id) !== myId);

  return (
    <div>
      <div className="page-header row-between">
        <div>
          <h2>Hey {(user?.name || '').split(' ')[0]} 👋</h2>
          <p>Here's what's happening at {user?.college}</p>
        </div>
        <Link to="/projects/new" className="btn btn-primary">+ Post a project</Link>
      </div>

      <div className="page-content">
        <div className="stats-row">
          <Link to="/projects" className="stat-card purple" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="stat-label">Projects</div>
            <div className="stat-value">{d.projects.length}</div>
            <div className="stat-delta">{hiring.length} hiring</div>
          </Link>
          <Link to="/people" className="stat-card green" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="stat-label">Members</div>
            <div className="stat-value">{d.people.length + 1}</div>
            <div className="stat-delta">from your college</div>
          </Link>
          <Link to="/applications" className="stat-card gold" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="stat-label">New applications</div>
            <div className="stat-value">{newApps}</div>
            <div className="stat-delta">{newReqs} mentorship request{newReqs === 1 ? '' : 's'}</div>
          </Link>
          <Link to="/messages" className="stat-card red" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="stat-label">Unread messages</div>
            <div className="stat-value">{unread}</div>
            <div className="stat-delta">{d.convos.length} conversation{d.convos.length === 1 ? '' : 's'}</div>
          </Link>
        </div>

        {(newApps > 0 || newReqs > 0) && (
          <div className="alert alert-success" style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            {newApps > 0 && <span>📥 {newApps} new application{newApps > 1 ? 's' : ''} to your projects. <Link to="/applications" style={{ color: 'inherit', fontWeight: 700 }}>Review →</Link></span>}
            {newReqs > 0 && <span>🤝 {newReqs} new mentorship request{newReqs > 1 ? 's' : ''}. <Link to="/mentors" style={{ color: 'inherit', fontWeight: 700 }}>Respond →</Link></span>}
          </div>
        )}

        <div className="section-row">
          <span className="section-title">🚀 Latest from your campus</span>
          <Link to="/projects" className="muted small">View all →</Link>
        </div>
        {others.length === 0 ? (
          <Empty icon="🚀" action={<Link to="/projects/new" className="btn btn-primary">Post your project</Link>}>
            No one from your college has posted yet. Be the first!
          </Empty>
        ) : (
          <div className="card-grid" style={{ marginBottom: '28px' }}>
            {others.slice(0, 6).map(p => <ProjectCard key={p._id} p={p} />)}
          </div>
        )}

        <div className="grid-2" style={{ marginTop: '24px' }}>
          <div className="card">
            <div className="section-row">
              <span className="section-title">👥 New members</span>
              <Link to="/people" className="muted small">All people →</Link>
            </div>
            {d.people.length === 0 ? <p className="muted small">You're one of the first here. Invite your friends!</p> : (
              <div className="stack">
                {d.people.slice(0, 5).map(p => (
                  <Link key={p._id} to={`/people/${p._id}`} className="row" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <Avatar user={p} size={34} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>{p.name}</div>
                      <div className="muted" style={{ fontSize: '12px' }}>{p.headline || memberLine(p)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="section-row">
              <span className="section-title">📅 Upcoming events</span>
              <Link to="/events" className="muted small">All events →</Link>
            </div>
            {d.events.length === 0 ? <p className="muted small">No upcoming events.</p> : (
              <div className="stack">
                {d.events.slice(0, 4).map(ev => {
                  const dt = new Date(ev.date);
                  return (
                    <div key={ev._id} className="row">
                      <div className="event-date" style={{ padding: '6px 10px' }}>
                        <div className="event-day" style={{ fontSize: '16px' }}>{dt.getDate()}</div>
                        <div className="event-month">{dt.toLocaleString('en', { month: 'short' })}</div>
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '14px' }}>{ev.title}</div>
                        <div className="muted" style={{ fontSize: '12px' }}>{ev.type}{ev.location ? ` · ${ev.location}` : ''}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

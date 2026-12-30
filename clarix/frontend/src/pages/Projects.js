// src/pages/Projects.js — what people in your college are building
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getProjects, errMsg } from '../services/api';
import ProjectCard from '../components/ProjectCard';
import { Empty, ErrorBox, Loading } from '../components/ui';

const ProjectsPage = () => {
  const [params, setParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState(params.get('q') || '');

  const kind   = params.get('kind') || '';
  const hiring = params.get('hiring') === '1';
  const mine   = params.get('mine') === '1';

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      getProjects({ q: params.get('q') || undefined, kind: kind || undefined, hiring: hiring ? 1 : undefined, mine: mine ? 1 : undefined })
        .then(res => { if (!cancelled) { setProjects(res.data.projects || []); setError(''); } })
        .catch(err => { if (!cancelled) setError(errMsg(err, 'Could not load projects.')); })
        .finally(() => { if (!cancelled) setLoading(false); });
    }, 250);
    return () => { cancelled = true; clearTimeout(t); };
  }, [params, kind, hiring, mine]);

  // debounce search box into the URL
  useEffect(() => {
    const t = setTimeout(() => { if ((params.get('q') || '') !== q) setParam('q', q.trim()); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div>
      <div className="page-header row-between">
        <div><h2>🚀 Projects & Startups</h2><p>What people from your college are building, and who they're looking for</p></div>
        <Link to="/projects/new" className="btn btn-primary">+ Post a project</Link>
      </div>

      <div className="page-content">
        <div className="filter-row">
          <input className="input" placeholder="🔍 Search by name, tech or role…" value={q} onChange={e => setQ(e.target.value)} />
          <div className="tab-row">
            {[['', 'All'], ['project', 'Projects'], ['startup', 'Startups']].map(([v, label]) => (
              <button key={label} className={`tab-btn${kind === v ? ' active' : ''}`} onClick={() => setParam('kind', v)}>{label}</button>
            ))}
            <button className={`tab-btn${hiring ? ' active' : ''}`} onClick={() => setParam('hiring', hiring ? '' : '1')}>🟢 Hiring</button>
            <button className={`tab-btn${mine ? ' active' : ''}`} onClick={() => setParam('mine', mine ? '' : '1')}>Mine</button>
          </div>
        </div>

        <ErrorBox>{error}</ErrorBox>

        {loading ? <Loading text="Loading projects…" /> : projects.length === 0 ? (
          <Empty icon="🚀" action={<Link to="/projects/new" className="btn btn-primary">Post the first one</Link>}>
            {mine ? "You haven't posted anything yet." : 'No projects match yet. Be the first to share what you are building!'}
          </Empty>
        ) : (
          <div className="card-grid">
            {projects.map(p => <ProjectCard key={p._id} p={p} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectsPage;

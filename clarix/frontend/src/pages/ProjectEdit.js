// src/pages/ProjectEdit.js — create or edit a project / startup
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getProject, createProject, updateProject, errMsg } from '../services/api';
import { ErrorBox, Loading } from '../components/ui';

const emptyRole = () => ({ title: '', description: '', skills: '', commitment: '', open: true });

const ProjectEdit = () => {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [f, setF] = useState({
    kind: 'project', title: '', tagline: '', description: '', stage: 'building',
    techStack: '', website: '', github: '', roles: [emptyRole()],
  });

  useEffect(() => {
    if (isNew) return;
    getProject(id)
      .then(res => {
        const p = res.data.project;
        if (!res.data.isOwner) { navigate(`/projects/${id}`); return; }
        setF({
          kind: p.kind, title: p.title, tagline: p.tagline || '', description: p.description || '', stage: p.stage,
          techStack: (p.techStack || []).join(', '), website: p.links?.website || '', github: p.links?.github || '',
          roles: (p.roles || []).map(r => ({ _id: r._id, title: r.title, description: r.description || '', skills: (r.skills || []).join(', '), commitment: r.commitment || '', open: r.open })),
        });
      })
      .catch(err => setError(errMsg(err, 'Could not load project.')))
      .finally(() => setLoading(false));
  }, [id, isNew, navigate]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setRole = (i, k, v) => setF({ ...f, roles: f.roles.map((r, idx) => idx === i ? { ...r, [k]: v } : r) });
  const removeRole = (i) => setF({ ...f, roles: f.roles.filter((_, idx) => idx !== i) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSaving(true);
    const data = {
      kind: f.kind, title: f.title, tagline: f.tagline, description: f.description, stage: f.stage,
      techStack: f.techStack.split(',').map(s => s.trim()).filter(Boolean),
      links: { website: f.website, github: f.github },
      roles: f.roles.filter(r => r.title.trim()).map(r => ({
        ...(r._id ? { _id: r._id } : {}),
        title: r.title, description: r.description, commitment: r.commitment, open: r.open,
        skills: r.skills.split(',').map(s => s.trim()).filter(Boolean),
      })),
    };
    try {
      const res = isNew ? await createProject(data) : await updateProject(id, data);
      navigate(`/projects/${res.data.project._id}`);
    } catch (err) {
      setError(errMsg(err, 'Could not save project.'));
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="page-header">
        <h2>{isNew ? '🚀 Post a project or startup' : '✏️ Edit project'}</h2>
        <p>Tell your college what you're building and who you need</p>
      </div>

      <div className="page-content">
        <form className="card" style={{ maxWidth: '760px' }} onSubmit={handleSubmit}>
          <ErrorBox>{error}</ErrorBox>

          <div className="form-group">
            <div className="label">This is a</div>
            <div className="tab-row">
              {[['project', '🛠️ Project'], ['startup', '🏢 Startup']].map(([v, label]) => (
                <button type="button" key={v} className={`tab-btn${f.kind === v ? ' active' : ''}`} onClick={() => setF({ ...f, kind: v })}>{label}</button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <div className="label">Name *</div>
            <input className="input" required maxLength={100} placeholder="e.g. CampusEats" value={f.title} onChange={set('title')} />
          </div>
          <div className="form-group">
            <div className="label">One-line pitch</div>
            <input className="input" maxLength={160} placeholder="e.g. Food delivery from campus canteens to hostels in 15 minutes" value={f.tagline} onChange={set('tagline')} />
          </div>
          <div className="form-group">
            <div className="label">Description</div>
            <textarea className="textarea" style={{ minHeight: '120px' }} maxLength={4000} placeholder="What problem does it solve? What's done so far? What's next?" value={f.description} onChange={set('description')} />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <div className="label">Stage</div>
              <select className="select" value={f.stage} onChange={set('stage')}>
                <option value="idea">💡 Idea</option>
                <option value="building">🛠️ Building</option>
                <option value="launched">🚀 Launched</option>
              </select>
            </div>
            <div className="form-group">
              <div className="label">Tech stack (comma-separated)</div>
              <input className="input" placeholder="React, Node, MongoDB" value={f.techStack} onChange={set('techStack')} />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group"><div className="label">Website</div><input className="input" placeholder="campuseats.app" value={f.website} onChange={set('website')} /></div>
            <div className="form-group"><div className="label">GitHub</div><input className="input" placeholder="github.com/you/repo" value={f.github} onChange={set('github')} /></div>
          </div>

          <div className="section-row" style={{ marginTop: '12px' }}>
            <span className="section-title">📨 Open roles</span>
            <button type="button" className="btn btn-secondary" onClick={() => setF({ ...f, roles: [...f.roles, emptyRole()] })}>+ Add role</button>
          </div>
          <p className="muted small" style={{ marginBottom: '12px' }}>People from your college can apply to these roles. Leave empty if you're not looking for anyone.</p>

          <div className="stack" style={{ marginBottom: '20px' }}>
            {f.roles.map((r, i) => (
              <div className="role-card" key={r._id || i}>
                <div className="grid-2">
                  <div className="form-group"><div className="label">Role title</div><input className="input" placeholder="e.g. Frontend developer" value={r.title} onChange={e => setRole(i, 'title', e.target.value)} /></div>
                  <div className="form-group"><div className="label">Commitment</div><input className="input" placeholder="e.g. 5 hrs/week, paid internship" value={r.commitment} onChange={e => setRole(i, 'commitment', e.target.value)} /></div>
                </div>
                <div className="form-group"><div className="label">Skills needed</div><input className="input" placeholder="React, CSS" value={r.skills} onChange={e => setRole(i, 'skills', e.target.value)} /></div>
                <div className="form-group"><div className="label">What they'll do</div><textarea className="textarea" style={{ minHeight: '60px' }} value={r.description} onChange={e => setRole(i, 'description', e.target.value)} /></div>
                <div className="row-between">
                  <label className="check-row"><input type="checkbox" checked={r.open} onChange={e => setRole(i, 'open', e.target.checked)} /> Accepting applications</label>
                  <button type="button" className="btn btn-danger" style={{ fontSize: '12px', padding: '6px 12px' }} onClick={() => removeRole(i)}>Remove</button>
                </div>
              </div>
            ))}
          </div>

          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : isNew ? 'Publish' : 'Save changes'}</button>
            <Link to={isNew ? '/projects' : `/projects/${id}`} className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectEdit;

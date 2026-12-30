// src/pages/ProjectDetail.js — project page: roles + apply, or (for the owner) manage applications
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProject, applyToRole, setApplicationStatus, deleteProject, withdrawApplication, errMsg } from '../services/api';
import { Avatar, Chips, ErrorBox, Loading, STAGES, StatusBadge, memberLine, timeAgo } from '../components/ui';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [applyRole, setApplyRole] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    getProject(id)
      .then(res => { setData(res.data); setError(''); })
      .catch(err => setError(errMsg(err, 'Could not load project.')));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (error && !data) return <div className="page-content"><ErrorBox>{error}</ErrorBox><Link to="/projects" className="btn btn-secondary">← Back to projects</Link></div>;
  if (!data) return <Loading />;

  const { project: p, isOwner, applications } = data;
  const myAppFor = (roleId) => applications.find(a => String(a.roleId) === String(roleId));

  const submitApplication = async () => {
    if (!note.trim()) { setError('Add a short note about why you fit.'); return; }
    setBusy(true); setError('');
    try {
      await applyToRole(p._id, applyRole._id, note.trim());
      setApplyRole(null); setNote('');
      load();
    } catch (err) { setError(errMsg(err, 'Could not apply.')); }
    finally { setBusy(false); }
  };

  const decide = async (appId, status) => {
    setError('');
    try { await setApplicationStatus(appId, status); load(); }
    catch (err) { setError(errMsg(err, 'Could not update application.')); }
  };

  const withdraw = async (appId) => {
    if (!window.confirm('Withdraw your application?')) return;
    try { await withdrawApplication(appId); load(); }
    catch (err) { setError(errMsg(err, 'Could not withdraw.')); }
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${p.title}"? Its applications will be deleted too. This can't be undone.`)) return;
    try { await deleteProject(p._id); navigate('/projects?mine=1'); }
    catch (err) { setError(errMsg(err, 'Could not delete project.')); }
  };

  const links = Object.entries(p.links || {}).filter(([, v]) => v);
  const pending = applications.filter(a => a.status === 'pending');

  return (
    <div>
      <div className="page-header row-between">
        <div>
          <Link to="/projects" className="muted small" style={{ textDecoration: 'none' }}>← Projects</Link>
          <h2 style={{ marginTop: '6px' }}>{p.title}</h2>
          {p.tagline && <p>{p.tagline}</p>}
        </div>
        {isOwner && (
          <div className="row">
            <Link to={`/projects/${p._id}/edit`} className="btn btn-secondary">✏️ Edit</Link>
            <button className="btn btn-danger" onClick={remove}>Delete</button>
          </div>
        )}
      </div>

      <div className="page-content">
        <ErrorBox>{error}</ErrorBox>

        <div className="grid-main">
          <div className="stack" style={{ gap: '16px' }}>
            <div className="card">
              <div className="row" style={{ flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                <span className={`badge ${p.kind === 'startup' ? 'badge-gold' : 'badge-purple'}`}>{p.kind === 'startup' ? 'Startup' : 'Project'}</span>
                <span className="badge badge-muted">{STAGES[p.stage]}</span>
                <span className="muted small">Posted {timeAgo(p.createdAt)}</span>
              </div>
              <p style={{ lineHeight: 1.7, whiteSpace: 'pre-wrap', fontSize: '15px' }}>{p.description || <span className="muted">No description yet.</span>}</p>
              {p.techStack?.length > 0 && <div style={{ marginTop: '16px' }}><Chips items={p.techStack} /></div>}
              {links.length > 0 && (
                <div className="link-row" style={{ marginTop: '14px' }}>
                  {links.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener noreferrer">{k} ↗</a>)}
                </div>
              )}
            </div>

            <div className="card">
              <div className="section-row"><span className="section-title">📨 Open roles</span></div>
              {p.roles.length === 0 ? (
                <p className="muted small">Not looking for anyone right now. You can still message {isOwner ? 'people' : 'the owner'} to talk.</p>
              ) : (
                <div className="stack">
                  {p.roles.map(r => {
                    const mine = !isOwner && myAppFor(r._id);
                    const count = isOwner ? applications.filter(a => String(a.roleId) === String(r._id)).length : 0;
                    return (
                      <div className={`role-card${r.open ? '' : ' closed'}`} key={r._id}>
                        <div className="row-between">
                          <div>
                            <div style={{ fontWeight: 700 }}>{r.title}</div>
                            <div className="muted small">{[r.commitment, r.open ? 'Open' : 'Closed'].filter(Boolean).join(' · ')}</div>
                          </div>
                          {isOwner ? (
                            <span className="badge badge-muted">{count} applicant{count === 1 ? '' : 's'}</span>
                          ) : mine ? (
                            <div className="row"><StatusBadge status={mine.status} />{mine.status === 'pending' && <button className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }} onClick={() => withdraw(mine._id)}>Withdraw</button>}</div>
                          ) : r.open ? (
                            <button className="btn btn-primary" style={{ fontSize: '13px' }} onClick={() => { setApplyRole(r); setNote(''); setError(''); }}>Apply</button>
                          ) : null}
                        </div>
                        {r.description && <p className="muted small" style={{ marginTop: '8px', lineHeight: 1.5 }}>{r.description}</p>}
                        {r.skills?.length > 0 && <div style={{ marginTop: '10px' }}><Chips items={r.skills} color="green" /></div>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {isOwner && (
              <div className="card">
                <div className="section-row">
                  <span className="section-title">📥 Applications</span>
                  {pending.length > 0 && <span className="badge badge-red">{pending.length} new</span>}
                </div>
                {applications.length === 0 ? <p className="muted small">No applications yet.</p> : (
                  <div className="stack">
                    {applications.map(a => (
                      <div className="list-item" key={a._id}>
                        <Link to={`/people/${a.applicant?._id}`}><Avatar user={a.applicant} /></Link>
                        <div className="grow">
                          <div><Link to={`/people/${a.applicant?._id}`} style={{ color: 'var(--text)', fontWeight: 600 }}>{a.applicant?.name}</Link> <span className="muted small">for {a.roleTitle} · {timeAgo(a.createdAt)}</span></div>
                          <div className="muted small">{memberLine(a.applicant)}</div>
                          <p className="small" style={{ marginTop: '6px', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{a.message}</p>
                        </div>
                        <div className="row" style={{ flexWrap: 'wrap' }}>
                          {a.status === 'pending' ? (
                            <>
                              <button className="btn btn-success" style={{ fontSize: '12px' }} onClick={() => decide(a._id, 'accepted')}>Accept</button>
                              <button className="btn btn-danger" style={{ fontSize: '12px' }} onClick={() => decide(a._id, 'rejected')}>Decline</button>
                            </>
                          ) : <StatusBadge status={a.status} />}
                          <Link to={`/messages?to=${a.applicant?._id}`} className="btn btn-secondary" style={{ fontSize: '12px' }}>💬 Message</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card">
            <div className="label">{isOwner ? 'You posted this' : 'Posted by'}</div>
            <Link to={`/people/${p.owner._id}`} className="row" style={{ textDecoration: 'none', color: 'inherit', margin: '10px 0' }}>
              <Avatar user={p.owner} size={46} />
              <div>
                <div style={{ fontWeight: 700 }}>{p.owner.name}</div>
                <div className="muted small">{memberLine(p.owner)}</div>
              </div>
            </Link>
            {p.owner.headline && <p className="muted small" style={{ marginBottom: '12px' }}>{p.owner.headline}</p>}
            {!isOwner && (
              <Link to={`/messages?to=${p.owner._id}`} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>💬 Message {p.owner.name.split(' ')[0]}</Link>
            )}
          </div>
        </div>
      </div>

      {applyRole && (
        <div className="modal-overlay" onClick={e => { if (e.target.classList.contains('modal-overlay')) setApplyRole(null); }}>
          <div className="modal-box">
            <button className="modal-close" onClick={() => setApplyRole(null)}>×</button>
            <div className="modal-title">Apply: {applyRole.title}</div>
            <div className="modal-sub">{p.owner.name} will see your profile and this note.</div>
            <ErrorBox>{error}</ErrorBox>
            <div className="form-group">
              <div className="label">Why you're a good fit</div>
              <textarea className="textarea" style={{ minHeight: '110px' }} maxLength={1000}
                        placeholder="e.g. I've built 2 React apps (links on my profile) and can give 6 hrs/week…"
                        value={note} onChange={e => setNote(e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={busy} onClick={submitApplication}>
              {busy ? 'Sending…' : 'Send application'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;

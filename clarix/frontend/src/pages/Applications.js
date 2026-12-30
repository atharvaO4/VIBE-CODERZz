// src/pages/Applications.js — applications to your projects, and ones you've sent
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getIncomingApplications, getMyApplications, setApplicationStatus, withdrawApplication, errMsg } from '../services/api';
import { Avatar, Empty, ErrorBox, Loading, StatusBadge, memberLine, timeAgo } from '../components/ui';

const ApplicationsPage = () => {
  const [incoming, setIncoming] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('received');

  const load = useCallback(async () => {
    try {
      const [i, m] = await Promise.all([getIncomingApplications(), getMyApplications()]);
      setIncoming(i.data.applications || []);
      setMine(m.data.applications || []);
      setError('');
    } catch (err) { setError(errMsg(err, 'Could not load applications.')); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const decide = async (id, status) => {
    try { await setApplicationStatus(id, status); await load(); }
    catch (err) { setError(errMsg(err, 'Could not update application.')); }
  };
  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try { await withdrawApplication(id); await load(); }
    catch (err) { setError(errMsg(err, 'Could not withdraw.')); }
  };

  if (loading) return <Loading text="Loading applications…" />;
  const newCount = incoming.filter(a => a.status === 'pending').length;

  return (
    <div>
      <div className="page-header">
        <h2>📨 Applications</h2>
        <p>People who want to join your projects, and roles you've applied for</p>
      </div>
      <div className="page-content">
        <div className="tab-row" style={{ marginBottom: '20px' }}>
          <button className={`tab-btn${tab === 'received' ? ' active' : ''}`} onClick={() => setTab('received')}>
            Received {newCount > 0 && <span className="unread-dot" style={{ marginLeft: 6 }}>{newCount}</span>}
          </button>
          <button className={`tab-btn${tab === 'sent' ? ' active' : ''}`} onClick={() => setTab('sent')}>Sent ({mine.length})</button>
        </div>
        <ErrorBox>{error}</ErrorBox>

        {tab === 'received' && (incoming.length === 0 ? (
          <Empty icon="📥" action={<Link to="/projects/new" className="btn btn-primary">Post a project with open roles</Link>}>
            No applications yet. Add open roles to your projects so people can apply.
          </Empty>
        ) : (
          <div className="stack">
            {incoming.map(a => (
              <div className="list-item" key={a._id}>
                <Link to={`/people/${a.applicant?._id}`}><Avatar user={a.applicant} /></Link>
                <div className="grow">
                  <div>
                    <Link to={`/people/${a.applicant?._id}`} style={{ color: 'var(--text)', fontWeight: 600 }}>{a.applicant?.name}</Link>
                    <span className="muted small"> applied for <b style={{ color: 'var(--text)' }}>{a.roleTitle}</b> at <Link to={`/projects/${a.project?._id}`} style={{ color: '#a89dff' }}>{a.project?.title || 'a deleted project'}</Link> · {timeAgo(a.createdAt)}</span>
                  </div>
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
        ))}

        {tab === 'sent' && (mine.length === 0 ? (
          <Empty icon="📤" action={<Link to="/projects?hiring=1" className="btn btn-primary">Browse projects that are hiring</Link>}>
            You haven't applied anywhere yet.
          </Empty>
        ) : (
          <div className="stack">
            {mine.map(a => (
              <div className="list-item" key={a._id}>
                <div className="grow">
                  <div style={{ fontWeight: 600 }}>
                    {a.roleTitle} · <Link to={`/projects/${a.project?._id}`} style={{ color: '#a89dff' }}>{a.project?.title || 'Deleted project'}</Link>
                  </div>
                  <div className="muted small">Owner: {a.owner?.name} · applied {timeAgo(a.createdAt)}</div>
                </div>
                <StatusBadge status={a.status} />
                {a.status === 'pending' && <button className="btn btn-secondary" style={{ fontSize: '12px' }} onClick={() => withdraw(a._id)}>Withdraw</button>}
                {a.owner && <Link to={`/messages?to=${a.owner._id}`} className="btn btn-secondary" style={{ fontSize: '12px' }}>💬 Message owner</Link>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApplicationsPage;

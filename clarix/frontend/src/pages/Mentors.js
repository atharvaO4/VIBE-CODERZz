// src/pages/Mentors.js — find mentors in your college; manage requests you send and receive
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMentors, getMyRequests, getIncomingReqs, sendMentorRequest, updateRequest, errMsg } from '../services/api';
import { Avatar, Chips, Empty, ErrorBox, Loading, StatusBadge, memberLine, timeAgo } from '../components/ui';

const MentorsPage = () => {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [mentors, setMentors] = useState([]);
  const [sent, setSent] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState(user?.openToMentor ? 'incoming' : 'find');

  const load = useCallback(async () => {
    try {
      const [m, s, i] = await Promise.all([getMentors(), getMyRequests(), getIncomingReqs()]);
      setMentors(m.data.mentors || []);
      setSent(s.data.requests || []);
      setIncoming(i.data.requests || []);
      setError('');
    } catch (err) { setError(errMsg(err, 'Could not load mentors.')); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  // /mentors?request=<id> opens the request box for that mentor (from a profile page)
  useEffect(() => {
    const id = params.get('request');
    if (!id || loading) return;
    const m = mentors.find(x => x._id === id);
    if (m) { setTab('find'); setModal(m); setMsg(''); }
    const next = new URLSearchParams(params); next.delete('request'); setParams(next, { replace: true });
  }, [params, loading, mentors, setParams]);

  const requestFor = (id) => sent.find(r => (r.senior?._id || r.senior) === id);

  const submit = async () => {
    if (!msg.trim()) { setError('Please write a short message.'); return; }
    setBusy(true); setError('');
    try { await sendMentorRequest(modal._id, msg.trim()); setModal(null); setMsg(''); await load(); }
    catch (err) { setError(errMsg(err, 'Could not send request.')); }
    finally { setBusy(false); }
  };

  const decide = async (id, status) => {
    try { await updateRequest(id, status); await load(); }
    catch (err) { setError(errMsg(err, 'Could not update request.')); }
  };

  if (loading) return <Loading text="Loading mentors…" />;

  const q = search.toLowerCase();
  const filtered = mentors.filter(m => !q ||
    [m.name, m.company, m.headline, m.branch, ...(m.skills || [])].some(v => (v || '').toLowerCase().includes(q)));
  const pendingIncoming = incoming.filter(r => r.status === 'pending');

  return (
    <div>
      <div className="page-header">
        <h2>🤝 Mentorship</h2>
        <p>Seniors and passouts from {user?.college} who are happy to guide you</p>
      </div>

      <div className="page-content">
        <div className="tab-row" style={{ marginBottom: '20px' }}>
          <button className={`tab-btn${tab === 'find' ? ' active' : ''}`} onClick={() => setTab('find')}>Find a mentor</button>
          <button className={`tab-btn${tab === 'sent' ? ' active' : ''}`} onClick={() => setTab('sent')}>My requests ({sent.length})</button>
          <button className={`tab-btn${tab === 'incoming' ? ' active' : ''}`} onClick={() => setTab('incoming')}>
            Requests to me {pendingIncoming.length > 0 && <span className="unread-dot" style={{ marginLeft: 6 }}>{pendingIncoming.length}</span>}
          </button>
        </div>

        <ErrorBox>{!modal && error}</ErrorBox>

        {tab === 'find' && (
          <>
            <div className="filter-row">
              <input className="input" placeholder="🔍 Search by name, company or skill…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {filtered.length === 0 ? (
              <Empty icon="🤝">No mentors from your college yet. Passouts and seniors can turn on "Open to mentoring" in their profile.</Empty>
            ) : (
              <div className="card-grid">
                {filtered.map(m => {
                  const req = requestFor(m._id);
                  return (
                    <div className="p-card" key={m._id}>
                      <Link to={`/people/${m._id}`} className="row" style={{ textDecoration: 'none', color: 'inherit' }}>
                        <Avatar user={m} size={46} color="green" />
                        <div>
                          <div className="p-card-title" style={{ fontSize: '16px' }}>{m.name}</div>
                          <div className="muted small">{memberLine(m)}</div>
                        </div>
                      </Link>
                      <div className="p-card-sub">{m.headline || m.bio || 'Happy to help juniors from my college.'}</div>
                      <Chips items={m.skills || []} max={4} />
                      <div style={{ marginTop: 'auto' }}>
                        {!req && <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { setModal(m); setMsg(''); setError(''); }}>Request mentorship</button>}
                        {req?.status === 'pending' && <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', cursor: 'default' }}>⏳ Request pending</button>}
                        {req?.status === 'accepted' && <Link to={`/messages?to=${m._id}`} className="btn btn-success" style={{ width: '100%', justifyContent: 'center' }}>💬 Message your mentor</Link>}
                        {req?.status === 'rejected' && <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', cursor: 'default' }}>Not available right now</button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {tab === 'sent' && (sent.length === 0 ? <Empty icon="📤">You haven't requested a mentor yet.</Empty> : (
          <div className="stack">
            {sent.map(r => r.senior && (
              <div className="list-item" key={r._id}>
                <Avatar user={r.senior} color="green" />
                <div className="grow">
                  <Link to={`/people/${r.senior._id}`} style={{ color: 'var(--text)', fontWeight: 600 }}>{r.senior.name}</Link>
                  <div className="muted small">{memberLine(r.senior)} · sent {timeAgo(r.createdAt)}</div>
                </div>
                <StatusBadge status={r.status} />
                {r.status === 'accepted' && <Link to={`/messages?to=${r.senior._id}`} className="btn btn-secondary" style={{ fontSize: '12px' }}>💬 Message</Link>}
              </div>
            ))}
          </div>
        ))}

        {tab === 'incoming' && (
          <>
            {!user?.openToMentor && (
              <div className="alert alert-success" style={{ color: 'var(--muted)', background: 'var(--surface2)', borderColor: 'var(--border)' }}>
                Want juniors to find you? Turn on <b>"Open to mentoring"</b> in your <Link to="/profile" style={{ color: 'var(--accent)' }}>profile</Link>.
              </div>
            )}
            {incoming.length === 0 ? <Empty icon="📥">No mentorship requests yet.</Empty> : (
              <div className="stack">
                {incoming.map(r => r.student && (
                  <div className="list-item" key={r._id}>
                    <Avatar user={r.student} />
                    <div className="grow">
                      <Link to={`/people/${r.student._id}`} style={{ color: 'var(--text)', fontWeight: 600 }}>{r.student.name}</Link>
                      <span className="muted small"> · {memberLine(r.student)} · {timeAgo(r.createdAt)}</span>
                      <p className="small" style={{ marginTop: '6px', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{r.message}</p>
                    </div>
                    <div className="row">
                      {r.status === 'pending' ? (
                        <>
                          <button className="btn btn-success" style={{ fontSize: '12px' }} onClick={() => decide(r._id, 'accepted')}>Accept</button>
                          <button className="btn btn-danger" style={{ fontSize: '12px' }} onClick={() => decide(r._id, 'rejected')}>Decline</button>
                        </>
                      ) : <StatusBadge status={r.status} />}
                      <Link to={`/messages?to=${r.student._id}`} className="btn btn-secondary" style={{ fontSize: '12px' }}>💬</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => { if (e.target.classList.contains('modal-overlay')) setModal(null); }}>
          <div className="modal-box">
            <button className="modal-close" onClick={() => setModal(null)}>×</button>
            <div className="modal-title">Request mentorship</div>
            <div className="modal-sub">Tell {modal.name} what you'd like help with</div>
            <ErrorBox>{error}</ErrorBox>
            <div className="form-group">
              <textarea className="textarea" style={{ minHeight: '110px' }} maxLength={1000}
                        placeholder="Hi! I'm in 3rd year CSE and want to get into backend roles. Could you guide me on projects and interview prep?"
                        value={msg} onChange={e => setMsg(e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={busy} onClick={submit}>
              {busy ? 'Sending…' : 'Send request'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorsPage;

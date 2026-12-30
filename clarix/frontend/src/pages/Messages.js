// src/pages/Messages.js — DMs with anyone from your college
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getConversations, getMessages, sendMessage, errMsg } from '../services/api';
import { Avatar, ErrorBox, Loading, memberLine, timeAgo } from '../components/ui';

const MessagesPage = () => {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const activeId = params.get('to');
  const [conversations, setConversations] = useState([]);
  const [partner, setPartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const myId = String(user?.id || user?._id);

  const loadConversations = useCallback(async () => {
    try {
      const res = await getConversations();
      setConversations(res.data.conversations || []);
    } catch (err) { setError(errMsg(err, 'Could not load conversations.')); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    loadConversations();
    const t = setInterval(loadConversations, 10000);
    return () => clearInterval(t);
  }, [loadConversations]);

  // load the open conversation (+ light polling)
  useEffect(() => {
    if (!activeId) { setMessages([]); setPartner(null); return; }
    let cancelled = false;
    const load = async () => {
      try {
        const res = await getMessages(activeId);
        if (cancelled) return;
        setPartner(res.data.user);
        setMessages(res.data.messages || []);
        setError('');
      } catch (err) { if (!cancelled) setError(errMsg(err, 'Could not load messages.')); }
    };
    load().then(loadConversations);
    const t = setInterval(load, 5000);
    return () => { cancelled = true; clearInterval(t); };
  }, [activeId, loadConversations]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || !activeId) return;
    setText('');
    try {
      const res = await sendMessage(activeId, body);
      setMessages(prev => [...prev, res.data.message]);
      loadConversations();
    } catch (err) {
      setText(body);
      setError(errMsg(err, 'Could not send message.'));
    }
  };

  const open = (id) => setParams({ to: id });

  if (loading) return <Loading text="Loading messages…" />;

  // a conversation started from a profile may not be in the list yet
  const list = partner && !conversations.some(c => String(c.user._id) === String(partner._id))
    ? [{ user: partner, lastText: 'New conversation', unread: 0 }, ...conversations]
    : conversations;

  return (
    <div>
      <div className="page-header">
        <h2>💬 Messages</h2>
        <p>Talk to anyone from {user?.college}: project owners, applicants, mentors, classmates</p>
      </div>

      <div className="page-content">
        <ErrorBox>{error}</ErrorBox>

        {list.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '44px 24px' }}>
            <div style={{ fontSize: '42px', marginBottom: '12px' }}>💬</div>
            <p className="muted" style={{ marginBottom: '16px' }}>No conversations yet. Find someone interesting and say hi.</p>
            <Link to="/people" className="btn btn-primary">Browse people</Link>
          </div>
        ) : (
          <div className="chat-layout" style={{ height: '560px' }}>
            <div className="chat-sidebar" style={{ width: '260px' }}>
              {list.map(c => (
                <div key={c.user._id} className={`chat-thread${String(activeId) === String(c.user._id) ? ' active' : ''}`} onClick={() => open(c.user._id)}>
                  <div className="row" style={{ gap: '10px' }}>
                    <Avatar user={c.user} size={32} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row-between" style={{ gap: '6px' }}>
                        <span className="chat-thread-name">{c.user.name}</span>
                        {c.unread > 0 && <span className="unread-dot">{c.unread}</span>}
                      </div>
                      <div className="chat-thread-preview">{c.lastFromMe ? 'You: ' : ''}{c.lastText}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="chat-main">
              {!activeId || !partner ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
                  {activeId ? 'Loading…' : 'Select a conversation'}
                </div>
              ) : (
                <>
                  <Link to={`/people/${partner._id}`} className="row" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', textDecoration: 'none', color: 'inherit' }}>
                    <Avatar user={partner} size={32} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{partner.name}</div>
                      <div className="muted" style={{ fontSize: '12px' }}>{memberLine(partner)}</div>
                    </div>
                  </Link>
                  <div className="chat-messages">
                    {messages.length === 0 && <div className="muted" style={{ textAlign: 'center', marginTop: '24px' }}>No messages yet. Say hello 👋</div>}
                    {messages.map(m => {
                      const mine = String(m.from) === myId;
                      return (
                        <div className={`chat-msg ${mine ? 'me' : 'them'}`} key={m._id}>
                          <div className="chat-bubble" style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
                          <div className="chat-time" style={{ textAlign: mine ? 'right' : 'left' }}>{timeAgo(m.createdAt)}</div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} />
                  </div>
                  <form className="chat-input-row" onSubmit={handleSend}>
                    <input className="chat-input" placeholder="Type a message…" maxLength={2000} value={text} onChange={e => setText(e.target.value)} />
                    <button type="submit" className="btn btn-primary">Send</button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesPage;

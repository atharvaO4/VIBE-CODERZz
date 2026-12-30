// src/pages/Events.js — campus events; any member can post, the poster can delete
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getEvents, createEvent, deleteEvent, errMsg } from '../services/api';
import { Empty, ErrorBox, Loading } from '../components/ui';

const emptyForm = { title: '', desc: '', type: 'Event', date: '', location: '', link: '' };

const EventsPage = () => {
  const { user } = useAuth();
  const myId = String(user?.id || user?._id);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadEvents = async () => {
    try {
      const res = await getEvents();
      setEvents(res.data?.events || []);
    } catch (err) { setError(errMsg(err, 'Could not load events.')); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadEvents(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      await createEvent({ ...form, date: new Date(form.date).toISOString() });
      setForm(emptyForm); setShowForm(false);
      await loadEvents();
    } catch (err) { setError(errMsg(err, 'Could not create event.')); }
    finally { setSaving(false); }
  };

  const handleDelete = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}"?`)) return;
    try {
      await deleteEvent(ev._id);
      setEvents(prev => prev.filter(x => x._id !== ev._id));
    } catch (err) { setError(errMsg(err, 'Could not delete event.')); }
  };

  if (loading) return <Loading text="Loading events…" />;

  return (
    <div>
      <div className="page-header row-between">
        <div><h2>📅 Events</h2><p>Hackathons, workshops and meetups at {user?.college}</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}>{showForm ? '✕ Close' : '+ Post an event'}</button>
      </div>

      <div className="page-content">
        <ErrorBox>{error}</ErrorBox>

        {showForm && (
          <form className="card" style={{ marginBottom: '20px', maxWidth: '720px' }} onSubmit={handleCreate}>
            <div className="section-row"><span className="section-title">New event</span></div>
            <div className="form-group">
              <div className="label">Title *</div>
              <input className="input" required maxLength={120} value={form.title} onChange={set('title')} placeholder="e.g. Hack the Campus 2027" />
            </div>
            <div className="form-group">
              <div className="label">Description</div>
              <textarea className="textarea" maxLength={1000} value={form.desc} onChange={set('desc')} placeholder="What's happening, who should come…" />
            </div>
            <div className="grid-3">
              <div className="form-group">
                <div className="label">Type</div>
                <select className="select" value={form.type} onChange={set('type')}>
                  {['Event', 'Workshop', 'Hackathon', 'Masterclass', 'Bootcamp'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <div className="label">Date & time *</div>
                <input className="input" type="datetime-local" required value={form.date} onChange={set('date')} />
              </div>
              <div className="form-group">
                <div className="label">Where</div>
                <input className="input" maxLength={120} value={form.location} onChange={set('location')} placeholder="Auditorium / Online" />
              </div>
            </div>
            <div className="form-group">
              <div className="label">Registration / meeting link</div>
              <input className="input" value={form.link} onChange={set('link')} placeholder="https://…" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Publishing…' : 'Publish event'}</button>
          </form>
        )}

        {events.length === 0 ? (
          <Empty icon="📅">No upcoming events. Organising something? Post it for your college.</Empty>
        ) : (
          <div className="event-list">
            {events.map(ev => {
              const d = new Date(ev.date);
              const mine = String(ev.postedBy?._id || ev.postedBy) === myId;
              return (
                <div className="event-card" key={ev._id} style={{ flexWrap: 'wrap' }}>
                  <div className="event-date">
                    <div className="event-day">{d.getDate()}</div>
                    <div className="event-month">{d.toLocaleString('en', { month: 'short' })}</div>
                  </div>
                  <div className="event-info" style={{ minWidth: '200px' }}>
                    <div className="event-title">{ev.title}</div>
                    <div className="event-meta" style={{ flexWrap: 'wrap' }}>
                      <span className="badge badge-purple">{ev.type || 'Event'}</span>
                      <span>🕒 {d.toLocaleString('en', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                      {ev.location && <span>📍 {ev.location}</span>}
                      {ev.postedBy?.name && <span>by {mine ? 'you' : ev.postedBy.name}</span>}
                    </div>
                    {ev.desc && <p className="muted small" style={{ marginTop: '6px', lineHeight: 1.5 }}>{ev.desc}</p>}
                  </div>
                  <div className="row">
                    {ev.link && <a href={ev.link} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '12px' }}>Register ↗</a>}
                    {mine && <button className="btn btn-danger" style={{ fontSize: '12px' }} onClick={() => handleDelete(ev)}>Delete</button>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;

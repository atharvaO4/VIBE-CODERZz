// src/pages/Profile.js — view + edit your own profile
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import ProfileForm, { profileToForm, formToProfile } from '../components/ProfileForm';
import { Avatar, Chips, ErrorBox, SuccessBox, memberLine } from '../components/ui';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSave = async (form) => {
    setError(''); setSuccess(''); setSaving(true);
    try {
      await updateProfile(formToProfile(form));
      setEditing(false);
      setSuccess('Profile updated!');
    } catch (err) {
      setError(errMsg(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const links = Object.entries(user?.links || {}).filter(([, v]) => v);

  return (
    <div>
      <div className="page-header row-between">
        <div><h2>👤 My Profile</h2><p>This is how people from your college see you</p></div>
        {!editing && <button className="btn btn-secondary" onClick={() => { setEditing(true); setSuccess(''); }}>✏️ Edit profile</button>}
      </div>

      <div className="page-content">
        <ErrorBox>{error}</ErrorBox>
        <SuccessBox>{success}</SuccessBox>

        {editing ? (
          <div className="card" style={{ maxWidth: '720px' }}>
            <div className="row-between" style={{ marginBottom: '16px' }}>
              <span className="section-title">Edit profile</span>
              <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
            </div>
            <ProfileForm initial={profileToForm(user)} submitLabel="Save changes" onSubmit={handleSave} saving={saving} />
          </div>
        ) : (
          <>
            <div className="profile-hero" style={{ flexWrap: 'wrap' }}>
              <Avatar user={user} size={72} />
              <div style={{ flex: 1, minWidth: '220px' }}>
                <h2 style={{ fontSize: '22px' }}>{user?.name}</h2>
                <p className="muted" style={{ marginTop: '4px' }}>{memberLine(user)}</p>
                {user?.headline && <p style={{ color: 'var(--accent)', marginTop: '6px', fontSize: '14px' }}>{user.headline}</p>}
                <div className="row" style={{ marginTop: '10px', flexWrap: 'wrap', gap: '8px' }}>
                  <span className="college-pill">✓ {user?.college}</span>
                  {user?.openToMentor && <span className="badge badge-green">🤝 Open to mentoring</span>}
                </div>
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <h3 style={{ marginBottom: '12px', fontSize: '15px' }}>About</h3>
                <p className="muted small" style={{ lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{user?.bio || 'Nothing here yet. Add a short intro.'}</p>
                {links.length > 0 && (
                  <div className="link-row" style={{ marginTop: '14px' }}>
                    {links.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener noreferrer">{k} ↗</a>)}
                  </div>
                )}
                <p className="muted small" style={{ marginTop: '14px' }}>{user?.email}</p>
              </div>
              <div className="card stack">
                <div>
                  <h3 style={{ marginBottom: '10px', fontSize: '15px' }}>⚡ Skills</h3>
                  {user?.skills?.length ? <Chips items={user.skills} /> : <span className="muted small">No skills added yet</span>}
                </div>
                <div>
                  <h3 style={{ marginBottom: '10px', fontSize: '15px' }}>🔎 Looking for</h3>
                  {user?.lookingFor?.length ? <Chips items={user.lookingFor} color="green" /> : <span className="muted small">Not specified</span>}
                </div>
                <Link to="/projects?mine=1" className="btn btn-secondary" style={{ alignSelf: 'flex-start' }}>🚀 My projects</Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;

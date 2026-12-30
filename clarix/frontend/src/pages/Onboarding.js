// src/pages/Onboarding.js — first-time profile setup after college sign-in
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import ProfileForm, { profileToForm, formToProfile } from '../components/ProfileForm';

const Onboarding = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (form) => {
    setError(''); setSaving(true);
    try {
      await updateProfile({ ...formToProfile(form), onboarded: true });
      navigate('/home');
    } catch (err) {
      setError(errMsg(err, 'Could not save your profile.'));
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '40px 20px' }}>
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        <div className="row-between" style={{ marginBottom: '20px' }}>
          <div className="logo">CLA<span>RIX</span></div>
          <button className="btn btn-secondary" onClick={() => { logout(); navigate('/login'); }}>Sign out</button>
        </div>
        <div className="card">
          <span className="college-pill">✓ Verified · {user?.college}</span>
          <h2 style={{ margin: '14px 0 6px' }}>Welcome, {(user?.name || '').split(' ')[0]} 👋</h2>
          <p className="muted" style={{ marginBottom: '24px', fontSize: '14px' }}>
            Set up your profile so people from your college know what you're into. You can change this any time.
          </p>
          {error && <div className="alert alert-error">{error}</div>}
          <ProfileForm initial={profileToForm(user)} submitLabel="Join my college community →" onSubmit={handleSubmit} saving={saving} />
        </div>
      </div>
    </div>
  );
};

export default Onboarding;

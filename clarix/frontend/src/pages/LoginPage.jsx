// src/pages/LoginPage.jsx — college Google account only
import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';

const LoginPage = () => {
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState(params.get('expired') ? 'Your session ended. Please sign in again.' : '');
  const [busy, setBusy] = useState(false);

  const handleGoogleSuccess = async (response) => {
    setError('');
    setBusy(true);
    try {
      const user = await googleLogin(response.credential);
      navigate(user.onboarded ? '/home' : '/onboarding');
    } catch (err) {
      setError(errMsg(err, 'Google sign-in failed. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '420px', padding: '32px', background: '#12121a', borderRadius: '20px', border: '1px solid #2a2a3e' }}>
        <Link to="/" className="logo" style={{ color: 'var(--text)', textDecoration: 'none' }}>CLA<span>RIX</span></Link>
        <h2 style={{ color: '#e8e8f0', margin: '20px 0 8px' }}>Sign in with your college account</h2>
        <p style={{ color: '#7a7a9a', fontSize: '14px', marginBottom: '24px', lineHeight: 1.5 }}>
          CLARIX is only for verified students and passouts. Use your college Google account
          (e.g. <b style={{ color: '#c8c8d8' }}>name@yourcollege.edu.in</b>) to join your college's community.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', opacity: busy ? .5 : 1 }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google sign-in failed. Please try again.')}
            theme="filled_black"
            size="large"
            width="356"
            text="continue_with"
          />
        </div>
        {busy && <p className="muted small" style={{ textAlign: 'center' }}>Verifying your college account…</p>}

        <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '12px', padding: '14px', marginTop: '16px', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6 }}>
          <b style={{ color: 'var(--text)' }}>Why a college account?</b><br />
          It proves you're really from your college, so everyone you see on CLARIX is from your campus.
          Personal Gmail accounts can't be used.
        </div>

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '12px', color: '#7a7a9a' }}>
          By continuing you agree to our <Link to="/privacy" style={{ color: '#6c63ff' }}>privacy policy</Link>.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;

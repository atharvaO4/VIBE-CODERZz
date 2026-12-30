// src/pages/Privacy.js — public privacy policy (required for Google sign-in)
import React from 'react';
import { Link } from 'react-router-dom';

const UPDATED = 'December 31, 2026';

const Privacy = () => (
  <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#c8c8d8', padding: '48px 20px' }}>
    <div style={{ maxWidth: '720px', margin: '0 auto', lineHeight: 1.7, fontSize: '15px' }}>
      <Link to="/" style={{ color: '#6c63ff', fontSize: '14px' }}>← Back to CLARIX</Link>
      <h1 style={{ fontFamily: 'Syne,sans-serif', color: '#e8e8f0', margin: '24px 0 4px' }}>Privacy Policy</h1>
      <p style={{ color: '#7a7a9a', fontSize: '13px', marginTop: 0 }}>Last updated: {UPDATED}</p>

      <p>CLARIX is a verified community where students and passouts from the same college share projects and startups, find teammates and mentors, and talk to each other. This page explains what we collect and how we use it.</p>

      <h2 style={h2}>What we collect</h2>
      <ul>
        <li><b>Account details:</b> your name, college email address and the college domain it belongs to (used to verify you and to show you only people from your college).</li>
        <li><b>Google sign-in:</b> when you sign in with your college Google account, we receive your name, email address and profile picture from Google. We do not receive your Google password or access to your Gmail, Drive or other Google data.</li>
        <li><b>Profile information you add:</b> such as student/passout status, year, branch, company, headline, bio, skills, links and what you are looking for. This is visible to other verified members of your college.</li>
        <li><b>Activity in the app:</b> projects and open roles you post, applications you send or receive, mentorship requests, events and messages you send to other members.</li>
      </ul>

      <h2 style={h2}>How we use it</h2>
      <p>Only to run CLARIX: to verify your college, log you in, show your profile and projects to members of your college, and deliver applications, mentorship requests and messages. We do not sell your data, show ads, or share it with third parties except the services that host the app (MongoDB Atlas for the database, Render and Vercel for hosting).</p>

      <h2 style={h2}>Storage and security</h2>
      <p>Data is stored in a MongoDB Atlas database. CLARIX never sees your Google password. Your login session is kept in your browser's local storage until you log out.</p>

      <h2 style={h2}>Your choices</h2>
      <p>You can edit your profile at any time. To delete your account and data, contact us at the address below and we will remove it.</p>

      <h2 style={h2}>Contact</h2>
      <p>Questions about this policy: <a href="mailto:atharvajagdale104@gmail.com" style={{ color: '#6c63ff' }}>atharvajagdale104@gmail.com</a></p>
    </div>
  </div>
);

const h2 = { fontFamily: 'Syne,sans-serif', color: '#e8e8f0', fontSize: '18px', marginTop: '28px' };

export default Privacy;

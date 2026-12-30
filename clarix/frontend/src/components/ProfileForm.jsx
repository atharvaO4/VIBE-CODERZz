// src/components/ProfileForm.jsx — shared by onboarding and profile editing
import React, { useState } from 'react';

const LOOKING_FOR = ['Teammates', 'Co-founder', 'Internship', 'Job', 'Mentorship', 'Freelance work'];

export const profileToForm = (u = {}) => ({
  name: u.name || '',
  status: u.status || 'student',
  headline: u.headline || '',
  branch: u.branch || '',
  year: u.year || '',
  gradYear: u.gradYear || '',
  company: u.company || '',
  bio: u.bio || '',
  skills: (u.skills || []).join(', '),
  lookingFor: u.lookingFor || [],
  openToMentor: !!u.openToMentor,
  github: u.links?.github || '',
  linkedin: u.links?.linkedin || '',
  website: u.links?.website || '',
});

export const formToProfile = (f) => ({
  name: f.name,
  status: f.status,
  headline: f.headline,
  branch: f.branch,
  year: f.status === 'student' ? f.year : '',
  gradYear: f.gradYear,
  company: f.status === 'alumni' ? f.company : '',
  bio: f.bio,
  skills: f.skills.split(',').map(s => s.trim()).filter(Boolean),
  lookingFor: f.lookingFor,
  openToMentor: f.openToMentor,
  links: { github: f.github, linkedin: f.linkedin, website: f.website },
});

const ProfileForm = ({ initial, submitLabel = 'Save', onSubmit, saving }) => {
  const [f, setF] = useState(initial);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggleLooking = (item) =>
    setF({ ...f, lookingFor: f.lookingFor.includes(item) ? f.lookingFor.filter(i => i !== item) : [...f.lookingFor, item] });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(f); }}>
      <div className="form-group">
        <div className="label">Full name</div>
        <input className="input" required value={f.name} onChange={set('name')} />
      </div>

      <div className="form-group">
        <div className="label">I am a</div>
        <div className="tab-row">
          {[['student', '🎓 Current student'], ['alumni', '💼 Passout / alumni']].map(([v, label]) => (
            <button type="button" key={v} className={`tab-btn${f.status === v ? ' active' : ''}`} onClick={() => setF({ ...f, status: v })}>{label}</button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="form-group">
          <div className="label">Branch *</div>
          <input className="input" required placeholder="e.g. CSE" value={f.branch} onChange={set('branch')} />
        </div>
        {f.status === 'student' ? (
          <div className="form-group">
            <div className="label">Year</div>
            <select className="select" value={f.year} onChange={set('year')}>
              <option value="">Select</option>
              {['1st', '2nd', '3rd', '4th', '5th'].map(y => <option key={y} value={y}>{y} year</option>)}
            </select>
          </div>
        ) : (
          <div className="form-group">
            <div className="label">Graduated in</div>
            <input className="input" placeholder="e.g. 2024" value={f.gradYear} onChange={set('gradYear')} />
          </div>
        )}
      </div>

      {f.status === 'alumni' && (
        <div className="form-group">
          <div className="label">Company / what you do now</div>
          <input className="input" placeholder="e.g. SDE at Google, or Founder at …" value={f.company} onChange={set('company')} />
        </div>
      )}

      <div className="form-group">
        <div className="label">Headline</div>
        <input className="input" maxLength={120} placeholder="e.g. Building a campus food-delivery app · Loves backend" value={f.headline} onChange={set('headline')} />
      </div>

      <div className="form-group">
        <div className="label">Skills (comma-separated)</div>
        <input className="input" placeholder="React, Node.js, Figma, ML" value={f.skills} onChange={set('skills')} />
      </div>

      <div className="form-group">
        <div className="label">About you</div>
        <textarea className="textarea" maxLength={600} placeholder="What are you working on? What do you want to build next?" value={f.bio} onChange={set('bio')} />
      </div>

      <div className="form-group">
        <div className="label">Looking for</div>
        <div className="tab-row">
          {LOOKING_FOR.map(item => (
            <button type="button" key={item} className={`tab-btn${f.lookingFor.includes(item) ? ' active' : ''}`} onClick={() => toggleLooking(item)}>{item}</button>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="check-row">
          <input type="checkbox" checked={f.openToMentor} onChange={e => setF({ ...f, openToMentor: e.target.checked })} />
          I'm open to mentoring juniors from my college
        </label>
      </div>

      <div className="grid-3">
        <div className="form-group"><div className="label">GitHub</div><input className="input" placeholder="github.com/you" value={f.github} onChange={set('github')} /></div>
        <div className="form-group"><div className="label">LinkedIn</div><input className="input" placeholder="linkedin.com/in/you" value={f.linkedin} onChange={set('linkedin')} /></div>
        <div className="form-group"><div className="label">Website</div><input className="input" placeholder="you.dev" value={f.website} onChange={set('website')} /></div>
      </div>

      <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={saving}>
        {saving ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
};

export default ProfileForm;

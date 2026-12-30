// src/components/ui.jsx — small shared UI pieces
import React from 'react';

export const initialsOf = (name) =>
  (name || 'U').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

export const Avatar = ({ user, size = 38, color = 'purple' }) => {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) };
  if (user?.avatar && /^https?:\/\//.test(user.avatar)) {
    return <img src={user.avatar} alt="" className="avatar" style={{ ...style, objectFit: 'cover' }} referrerPolicy="no-referrer" />;
  }
  return <div className={`avatar avatar-${color}`} style={style}>{initialsOf(user?.name)}</div>;
};

export const ErrorBox = ({ children }) => children ? (
  <div className="alert alert-error">{children}</div>
) : null;

export const SuccessBox = ({ children }) => children ? (
  <div className="alert alert-success">{children}</div>
) : null;

export const Loading = ({ text = 'Loading...' }) => (
  <div style={{ padding: '40px', color: 'var(--muted)' }}>{text}</div>
);

export const Empty = ({ icon, children, action }) => (
  <div className="card" style={{ textAlign: 'center', padding: '44px 24px' }}>
    <div style={{ fontSize: '42px', marginBottom: '12px' }}>{icon}</div>
    <p style={{ color: 'var(--muted)', marginBottom: action ? '16px' : 0 }}>{children}</p>
    {action}
  </div>
);

export const Chips = ({ items = [], max, color = 'purple' }) => {
  const list = max ? items.slice(0, max) : items;
  if (!list.length) return null;
  return (
    <div className="chips">
      {list.map(s => <span className={`badge badge-${color}`} key={s}>{s}</span>)}
      {max && items.length > max && <span className="badge badge-muted">+{items.length - max}</span>}
    </div>
  );
};

// One-line description of a member: "3rd year · CSE" / "Passout 2024 · SDE @ Google"
export const memberLine = (u) => {
  if (!u) return '';
  const parts = u.status === 'alumni'
    ? [`Passout${u.gradYear ? ' ' + u.gradYear : ''}`, u.company]
    : [u.year ? `${u.year} year` : 'Student', u.branch];
  return parts.filter(Boolean).join(' · ');
};

export const timeAgo = (date) => {
  if (!date) return '';
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); if (d < 30) return `${d}d ago`;
  return new Date(date).toLocaleDateString();
};

export const STAGES = { idea: '💡 Idea', building: '🛠️ Building', launched: '🚀 Launched' };

export const StatusBadge = ({ status }) => {
  const map = { pending: ['badge-gold', '⏳ Pending'], accepted: ['badge-green', '✅ Accepted'], rejected: ['badge-red', 'Declined'] };
  const [cls, label] = map[status] || ['badge-muted', status];
  return <span className={`badge ${cls}`}>{label}</span>;
};

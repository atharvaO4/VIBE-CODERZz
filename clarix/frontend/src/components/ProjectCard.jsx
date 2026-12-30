// src/components/ProjectCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Avatar, Chips, STAGES, timeAgo } from './ui';

const ProjectCard = ({ p }) => {
  const openRoles = (p.roles || []).filter(r => r.open);
  return (
    <Link to={`/projects/${p._id}`} className="p-card">
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="p-card-title">{p.title}</div>
          {p.tagline && <div className="p-card-sub" style={{ marginTop: '4px' }}>{p.tagline}</div>}
        </div>
        <span className={`badge ${p.kind === 'startup' ? 'badge-gold' : 'badge-purple'}`}>{p.kind === 'startup' ? 'Startup' : 'Project'}</span>
      </div>
      <div className="row small muted" style={{ gap: '8px' }}>
        <span>{STAGES[p.stage] || p.stage}</span>
        {openRoles.length > 0 && <span className="badge badge-green">Hiring · {openRoles.length} role{openRoles.length > 1 ? 's' : ''}</span>}
      </div>
      <Chips items={p.techStack || []} max={4} />
      {openRoles.length > 0 && (
        <div className="small muted">Looking for: <span style={{ color: 'var(--text)' }}>{openRoles.slice(0, 3).map(r => r.title).join(', ')}{openRoles.length > 3 ? '…' : ''}</span></div>
      )}
      {p.owner?.name && (
        <div className="p-card-foot">
          <Avatar user={p.owner} size={26} />
          <span style={{ color: 'var(--text)' }}>{p.owner.name}</span>
          <span style={{ marginLeft: 'auto' }}>{timeAgo(p.createdAt)}</span>
        </div>
      )}
    </Link>
  );
};

export default ProjectCard;

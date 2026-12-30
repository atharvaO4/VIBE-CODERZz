// src/services/api.js
// Central API service — all backend calls go through here
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5001/api'
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('clarix_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the session is no longer valid, drop the token and go to login
api.interceptors.response.use(
  res => res,
  err => {
    const url = err.config?.url || '';
    if (err.response?.status === 401 && !url.includes('/auth/google') && localStorage.getItem('clarix_token')) {
      localStorage.removeItem('clarix_token');
      if (!window.location.pathname.startsWith('/login')) window.location.assign('/login?expired=1');
    }
    return Promise.reject(err);
  }
);

// Pull a readable error message out of an axios error
export const errMsg = (err, fallback = 'Something went wrong.') =>
  err?.response?.data?.message || fallback;

// ── AUTH ────────────────────────────────
export const googleLogin = (credential) => api.post('/auth/google', { credential });
export const getMe       = ()           => api.get('/auth/me');

// ── PROFILE & PEOPLE ────────────────────
export const updateProfile = (data)   => api.put('/users/me', data);
export const getPeople     = (params) => api.get('/users', { params });
export const getPerson     = (id)     => api.get(`/users/${id}`);

// ── PROJECTS ────────────────────────────
export const getProjects   = (params)   => api.get('/projects', { params });
export const getProject    = (id)       => api.get(`/projects/${id}`);
export const createProject = (data)     => api.post('/projects', data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id)       => api.delete(`/projects/${id}`);
export const applyToRole   = (id, roleId, message) => api.post(`/projects/${id}/apply`, { roleId, message });

// ── APPLICATIONS ────────────────────────
export const getMyApplications       = ()           => api.get('/projects/applications/mine');
export const getIncomingApplications = ()           => api.get('/projects/applications/incoming');
export const setApplicationStatus    = (id, status) => api.patch(`/projects/applications/${id}`, { status });
export const withdrawApplication     = (id)         => api.delete(`/projects/applications/${id}`);

// ── MENTORS ─────────────────────────────
export const getMentors        = ()                  => api.get('/mentors');
export const sendMentorRequest = (mentorId, message) => api.post('/mentors/request', { mentorId, message });
export const getMyRequests     = ()                  => api.get('/mentors/my-requests');
export const getIncomingReqs   = ()                  => api.get('/mentors/incoming');
export const updateRequest     = (id, status)        => api.patch(`/mentors/request/${id}`, { status });

// ── EVENTS ──────────────────────────────
export const getEvents   = ()     => api.get('/events');
export const createEvent = (data) => api.post('/events', data);
export const deleteEvent = (id)   => api.delete(`/events/${id}`);

// ── MESSAGES ────────────────────────────
export const getConversations = ()         => api.get('/messages');
export const getMessages      = (userId)   => api.get(`/messages/${userId}`);
export const sendMessage      = (to, text) => api.post('/messages', { to, text });

export default api;

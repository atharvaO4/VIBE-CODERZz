// ─────────────────────────────────────────
//  CLARIX Backend — server.js
//  Entry point for the Express API
// ─────────────────────────────────────────
const express = require('express');
const cors    = require('cors');
const dotenv  = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

// ── Middleware ──────────────────────────
// CLIENT_URL can be a comma-separated list, e.g. "https://vibe-coder-zz.vercel.app,http://localhost:3000"
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    // allow non-browser requests (curl, health checks) and listed origins
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error(`CORS: ${origin} not allowed`));
  },
  credentials: true,
}));
app.use(express.json());

// ── Routes ──────────────────────────────
app.use('/api/auth',     require('./routes/authRoutes'));
app.use('/api/users',    require('./routes/userRoutes'));
app.use('/api/roadmap',  require('./routes/roadmapRoutes'));
app.use('/api/mentors',  require('./routes/mentorRoutes'));
app.use('/api/events',   require('./routes/eventRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));

// ── Health check ────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CLARIX API running' });
});

// ── 404 fallback ────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 CLARIX server running on port ${PORT}`));

// routes/userRoutes.js — own profile + the college people directory
const express = require('express');
const router  = express.Router();
const User    = require('../models/User');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');
const { selfUser } = require('../controllers/authController');
const { str, list, url, escapeRegex, PUBLIC_USER, CARD_USER } = require('../utils/clean');

router.use(protect);

// PUT /api/users/me — update own profile (also used for first-time onboarding)
router.put('/me', async (req, res) => {
  try {
    const b = req.body || {};
    const u = req.user;

    if (b.name !== undefined)     u.name = str(b.name, 80) || u.name;
    if (b.status !== undefined) {
      if (!['student', 'alumni'].includes(b.status))
        return res.status(400).json({ success: false, message: 'Status must be student or alumni.' });
      u.status = b.status;
    }
    if (b.headline !== undefined) u.headline = str(b.headline, 120);
    if (b.branch !== undefined)   u.branch   = str(b.branch, 60);
    if (b.year !== undefined)     u.year     = str(b.year, 20);
    if (b.gradYear !== undefined) u.gradYear = str(b.gradYear, 10);
    if (b.company !== undefined)  u.company  = str(b.company, 80);
    if (b.bio !== undefined)      u.bio      = str(b.bio, 600);
    if (b.skills !== undefined)   u.skills   = list(b.skills, 25, 40);
    if (b.lookingFor !== undefined) u.lookingFor = list(b.lookingFor, 6, 40);
    if (b.openToMentor !== undefined) u.openToMentor = !!b.openToMentor;
    if (b.links !== undefined) {
      u.links = { github: url(b.links?.github), linkedin: url(b.links?.linkedin), website: url(b.links?.website) };
    }
    if (b.onboarded === true) {
      if (!u.branch) return res.status(400).json({ success: false, message: 'Please add your branch.' });
      u.onboarded = true;
    }

    await u.save();
    res.json({ success: true, user: selfUser(u) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/users?q=&status=&skill=&mentor=1 — people from your college
router.get('/', async (req, res) => {
  try {
    const filter = { college: req.user.college, onboarded: true, _id: { $ne: req.user._id } };
    if (['student', 'alumni'].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.mentor === '1') filter.openToMentor = true;
    if (req.query.skill) filter.skills = { $regex: `^${escapeRegex(str(req.query.skill, 40))}$`, $options: 'i' };
    const q = str(req.query.q, 60);
    if (q) {
      const rx = { $regex: escapeRegex(q), $options: 'i' };
      filter.$or = [{ name: rx }, { headline: rx }, { branch: rx }, { company: rx }, { skills: rx }];
    }
    const users = await User.find(filter).select(CARD_USER).sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, users });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/users/:id — a member's profile + their projects (same college only)
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, college: req.user.college }).select(PUBLIC_USER);
    if (!user) return res.status(404).json({ success: false, message: 'Member not found in your college.' });
    const projects = await Project.find({ owner: user._id, college: req.user.college })
      .select('title tagline kind stage techStack roles createdAt').sort({ createdAt: -1 });
    res.json({ success: true, user, projects });
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ success: false, message: 'Member not found.' });
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

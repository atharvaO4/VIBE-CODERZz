// routes/projectRoutes.js — projects/startups, open roles and applications (scoped to your college)
const express     = require('express');
const router      = express.Router();
const Project     = require('../models/Project');
const Application = require('../models/Application');
const { protect } = require('../middleware/auth');
const { str, list, url, escapeRegex, CARD_USER } = require('../utils/clean');

router.use(protect);

const fail = (res, err) => {
  if (err.name === 'CastError') return res.status(404).json({ success: false, message: 'Not found.' });
  if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: err.message });
  res.status(500).json({ success: false, message: err.message });
};

// Build clean project fields from the request body
const projectFields = (b = {}) => {
  const fields = {
    kind:        b.kind === 'startup' ? 'startup' : 'project',
    title:       str(b.title, 100),
    tagline:     str(b.tagline, 160),
    description: str(b.description, 4000),
    stage:       ['idea', 'building', 'launched'].includes(b.stage) ? b.stage : 'building',
    techStack:   list(b.techStack, 15, 30),
    links:       { website: url(b.links?.website), github: url(b.links?.github) },
  };
  if (Array.isArray(b.roles)) {
    fields.roles = b.roles.slice(0, 10)
      .map(r => ({
        ...(r._id ? { _id: r._id } : {}),
        title:       str(r.title, 80),
        description: str(r.description, 500),
        skills:      list(r.skills, 10, 30),
        commitment:  str(r.commitment, 60),
        open:        r.open !== false,
      }))
      .filter(r => r.title);
  }
  return fields;
};

// ── Applications (declared before /:id routes) ──────────────────────────────

// GET /api/projects/applications/mine — applications I sent
router.get('/applications/mine', async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('project', 'title kind')
      .populate('owner', CARD_USER)
      .sort({ createdAt: -1 });
    res.json({ success: true, applications });
  } catch (err) { fail(res, err); }
});

// GET /api/projects/applications/incoming — applications to my projects
router.get('/applications/incoming', async (req, res) => {
  try {
    const applications = await Application.find({ owner: req.user._id })
      .populate('project', 'title kind')
      .populate('applicant', CARD_USER)
      .sort({ createdAt: -1 });
    res.json({ success: true, applications });
  } catch (err) { fail(res, err); }
});

// PATCH /api/projects/applications/:id — owner accepts / rejects
router.patch('/applications/:id', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected', 'pending'].includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    if (String(app.owner) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Only the project owner can do this.' });
    app.status = status;
    app.updatedAt = new Date();
    await app.save();
    res.json({ success: true, application: app });
  } catch (err) { fail(res, err); }
});

// DELETE /api/projects/applications/:id — applicant withdraws
router.delete('/applications/:id', async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    if (String(app.applicant) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'You can only withdraw your own application.' });
    await app.deleteOne();
    res.json({ success: true });
  } catch (err) { fail(res, err); }
});

// ── Projects ───────────────────────────────────────────────────────────────

// GET /api/projects?q=&kind=&hiring=1&mine=1
router.get('/', async (req, res) => {
  try {
    const filter = { college: req.user.college };
    if (['project', 'startup'].includes(req.query.kind)) filter.kind = req.query.kind;
    if (req.query.hiring === '1') filter['roles.open'] = true;
    if (req.query.mine === '1') filter.owner = req.user._id;
    const q = str(req.query.q, 60);
    if (q) {
      const rx = { $regex: escapeRegex(q), $options: 'i' };
      filter.$or = [{ title: rx }, { tagline: rx }, { techStack: rx }, { 'roles.title': rx }, { 'roles.skills': rx }];
    }
    const projects = await Project.find(filter)
      .select('-description')
      .populate('owner', CARD_USER)
      .sort({ createdAt: -1 })
      .limit(200);
    res.json({ success: true, projects });
  } catch (err) { fail(res, err); }
});

// POST /api/projects
router.post('/', async (req, res) => {
  try {
    const fields = projectFields(req.body);
    if (!fields.title) return res.status(400).json({ success: false, message: 'Please give your project a title.' });
    const project = await Project.create({ ...fields, owner: req.user._id, college: req.user.college });
    res.status(201).json({ success: true, project });
  } catch (err) { fail(res, err); }
});

// GET /api/projects/:id — details; owner also gets applications, others get their own
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, college: req.user.college })
      .populate('owner', CARD_USER + ' links');
    if (!project) return res.status(404).json({ success: false, message: 'Project not found in your college.' });

    const isOwner = String(project.owner._id) === String(req.user._id);
    const applications = isOwner
      ? await Application.find({ project: project._id }).populate('applicant', CARD_USER).sort({ createdAt: -1 })
      : await Application.find({ project: project._id, applicant: req.user._id });
    res.json({ success: true, project, isOwner, applications });
  } catch (err) { fail(res, err); }
});

// PUT /api/projects/:id — owner edits
router.put('/:id', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, college: req.user.college });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    if (String(project.owner) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Only the owner can edit this project.' });
    const fields = projectFields(req.body);
    if (!fields.title) return res.status(400).json({ success: false, message: 'Title is required.' });
    project.set({ ...fields, updatedAt: new Date() });
    await project.save();
    res.json({ success: true, project });
  } catch (err) { fail(res, err); }
});

// DELETE /api/projects/:id — owner deletes (and its applications)
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, college: req.user.college });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    if (String(project.owner) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Only the owner can delete this project.' });
    await Application.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ success: true });
  } catch (err) { fail(res, err); }
});

// POST /api/projects/:id/apply  { roleId, message }
router.post('/:id/apply', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, college: req.user.college });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found in your college.' });
    if (String(project.owner) === String(req.user._id))
      return res.status(400).json({ success: false, message: "You can't apply to your own project." });

    const role = project.roles.id(req.body.roleId);
    if (!role) return res.status(404).json({ success: false, message: 'That role no longer exists.' });
    if (!role.open) return res.status(400).json({ success: false, message: 'This role is closed.' });

    const message = str(req.body.message, 1000);
    if (!message) return res.status(400).json({ success: false, message: 'Add a short note about why you fit.' });

    const application = await Application.create({
      project: project._id, roleId: role._id, roleTitle: role.title,
      applicant: req.user._id, owner: project.owner, college: req.user.college, message,
    });
    res.status(201).json({ success: true, application });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'You already applied for this role.' });
    fail(res, err);
  }
});

module.exports = router;

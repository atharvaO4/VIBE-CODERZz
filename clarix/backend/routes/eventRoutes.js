// routes/eventRoutes.js — events for your college; any member can post, the poster can delete
const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');
const { str, url } = require('../utils/clean');

require('../models/EventAndMessage');
const Event = () => mongoose.model('Event');
const TYPES = ['Workshop', 'Hackathon', 'Masterclass', 'Bootcamp', 'Event'];

router.use(protect);

// GET /api/events — upcoming events in your college (and anything from the last day)
router.get('/', async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const events = await Event().find({ college: req.user.college, date: { $gte: since } })
      .populate('postedBy', 'name avatar')
      .sort({ date: 1 });
    res.json({ success: true, events });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/events
router.post('/', async (req, res) => {
  try {
    const b = req.body || {};
    const title = str(b.title, 120);
    const date  = new Date(b.date);
    if (!title) return res.status(400).json({ success: false, message: 'Event title is required.' });
    if (isNaN(date)) return res.status(400).json({ success: false, message: 'Please pick a valid date.' });
    const event = await Event().create({
      title, date,
      desc:     str(b.desc, 1000),
      type:     TYPES.includes(b.type) ? b.type : 'Event',
      location: str(b.location, 120),
      link:     url(b.link),
      postedBy: req.user._id,
      college:  req.user.college,
    });
    res.status(201).json({ success: true, event });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// DELETE /api/events/:id — only whoever posted it
router.delete('/:id', async (req, res) => {
  try {
    const event = await Event().findOne({ _id: req.params.id, college: req.user.college });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    if (String(event.postedBy) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Only the person who posted this event can delete it.' });
    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted.' });
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ success: false, message: 'Event not found.' });
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

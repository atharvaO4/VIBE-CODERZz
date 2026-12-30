// routes/messageRoutes.js — direct messages between members of the same college
const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const User     = require('../models/User');
const { protect } = require('../middleware/auth');
const { str, CARD_USER } = require('../utils/clean');

require('../models/EventAndMessage');           // registers the Message model
const Message = () => mongoose.model('Message');

router.use(protect);

// GET /api/messages — my conversations (latest message per person), newest first
router.get('/', async (req, res) => {
  try {
    const me = req.user._id;
    const rows = await Message().aggregate([
      { $match: { $or: [{ from: me }, { to: me }] } },
      { $sort: { createdAt: -1 } },
      { $group: {
          _id: { $cond: [{ $eq: ['$from', me] }, '$to', '$from'] },
          lastText: { $first: '$text' },
          lastAt:   { $first: '$createdAt' },
          lastFrom: { $first: '$from' },
          unread:   { $sum: { $cond: [{ $and: [{ $eq: ['$to', me] }, { $eq: ['$read', false] }] }, 1, 0] } },
      } },
      { $sort: { lastAt: -1 } },
      { $limit: 100 },
    ]);
    const people = await User.find({ _id: { $in: rows.map(r => r._id) }, college: req.user.college }).select(CARD_USER);
    const byId = new Map(people.map(p => [String(p._id), p]));
    const conversations = rows
      .filter(r => byId.has(String(r._id)))
      .map(r => ({ user: byId.get(String(r._id)), lastText: r.lastText, lastAt: r.lastAt, lastFromMe: String(r.lastFrom) === String(me), unread: r.unread }));
    res.json({ success: true, conversations });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/messages/:userId — conversation with one member (marks theirs as read)
router.get('/:userId', async (req, res) => {
  try {
    const other = await User.findOne({ _id: req.params.userId, college: req.user.college }).select(CARD_USER);
    if (!other) return res.status(404).json({ success: false, message: 'Member not found in your college.' });
    const me = req.user._id;
    const messages = await Message().find({
      $or: [{ from: me, to: other._id }, { from: other._id, to: me }],
    }).sort({ createdAt: 1 }).limit(500);
    await Message().updateMany({ from: other._id, to: me, read: false }, { $set: { read: true } });
    res.json({ success: true, user: other, messages });
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ success: false, message: 'Member not found.' });
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/messages  { to, text }
router.post('/', async (req, res) => {
  try {
    const text = str(req.body.text, 2000);
    if (!text) return res.status(400).json({ success: false, message: 'Message is empty.' });
    if (String(req.body.to) === String(req.user._id))
      return res.status(400).json({ success: false, message: "You can't message yourself." });
    const to = await User.findOne({ _id: req.body.to, college: req.user.college }).select('_id');
    if (!to) return res.status(404).json({ success: false, message: 'You can only message members of your college.' });
    const message = await Message().create({ from: req.user._id, to: to._id, text });
    res.status(201).json({ success: true, message });
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ success: false, message: 'Member not found.' });
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

// controllers/mentorController.js — mentorship within a college
// (MentorRequest keeps its original field names: `student` = mentee, `senior` = mentor)
const MentorRequest = require('../models/MentorRequest');
const User          = require('../models/User');
const { str, CARD_USER } = require('../utils/clean');

// @route  GET /api/mentors — members of your college open to mentoring
exports.getMentors = async (req, res) => {
  try {
    const mentors = await User.find({
      college: req.user.college, onboarded: true, openToMentor: true, _id: { $ne: req.user._id },
    }).select(CARD_USER + ' bio').sort({ status: 1, createdAt: -1 });
    res.json({ success: true, mentors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  POST /api/mentors/request  { mentorId, message }
exports.sendRequest = async (req, res) => {
  try {
    const mentorId = req.body.mentorId || req.body.seniorId;
    const message  = str(req.body.message, 1000);
    if (!message) return res.status(400).json({ success: false, message: 'Please write a short message.' });
    if (String(mentorId) === String(req.user._id))
      return res.status(400).json({ success: false, message: "You can't request yourself." });

    const mentor = await User.findOne({ _id: mentorId, college: req.user.college, openToMentor: true });
    if (!mentor) return res.status(404).json({ success: false, message: 'This person is not available as a mentor.' });

    const existing = await MentorRequest.findOne({ student: req.user._id, senior: mentor._id });
    if (existing) return res.status(400).json({ success: false, message: 'Request already sent.' });

    const request = await MentorRequest.create({ student: req.user._id, senior: mentor._id, message });
    res.status(201).json({ success: true, request });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Request already sent.' });
    if (err.name === 'CastError') return res.status(404).json({ success: false, message: 'Mentor not found.' });
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/mentors/my-requests — requests I sent
exports.myRequests = async (req, res) => {
  try {
    const requests = await MentorRequest.find({ student: req.user._id })
      .populate('senior', CARD_USER).sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/mentors/incoming — requests sent to me
exports.incomingRequests = async (req, res) => {
  try {
    const requests = await MentorRequest.find({ senior: req.user._id })
      .populate('student', CARD_USER).sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  PATCH /api/mentors/request/:id  { status }
exports.updateRequest = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    const request = await MentorRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    if (String(request.senior) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Not authorized.' });

    request.status    = status;
    request.updatedAt = new Date();
    await request.save();
    res.json({ success: true, request });
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ success: false, message: 'Request not found.' });
    res.status(500).json({ success: false, message: err.message });
  }
};

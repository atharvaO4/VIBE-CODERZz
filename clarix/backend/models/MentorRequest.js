// models/MentorRequest.js
const mongoose = require('mongoose');

const MentorRequestSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senior:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status:  { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// One request per student–senior pair; also speeds up incoming-request lookups
MentorRequestSchema.index({ student: 1, senior: 1 }, { unique: true });
MentorRequestSchema.index({ senior: 1, createdAt: -1 });

module.exports = mongoose.model('MentorRequest', MentorRequestSchema);

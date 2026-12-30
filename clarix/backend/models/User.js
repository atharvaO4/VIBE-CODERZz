// models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  googleId: { type: String, sparse: true },
  avatar:   { type: String, default: '' },

  // College community — the verified Google Workspace domain (e.g. "vit.edu.in")
  college:  { type: String, lowercase: true, index: true },

  // Profile
  onboarded: { type: Boolean, default: false },
  status:    { type: String, enum: ['student', 'alumni'], default: 'student' }, // alumni = passout
  headline:  { type: String, default: '', maxlength: 120 },   // "Building X" / "SDE @ Google"
  branch:    String,
  year:      String,   // current year for students (e.g. "3rd")
  gradYear:  String,   // graduation year (e.g. "2025")
  company:   String,   // for alumni
  bio:       { type: String, default: '', maxlength: 600 },
  skills:    [String],
  links: {
    github:   String,
    linkedin: String,
    website:  String,
  },
  lookingFor:   { type: [String], default: [] },  // e.g. ["Teammates", "Internship", "Co-founder"]
  openToMentor: { type: Boolean, default: false },

  createdAt: { type: Date, default: Date.now }
});

UserSchema.index({ college: 1, onboarded: 1, createdAt: -1 });

module.exports = mongoose.model('User', UserSchema);

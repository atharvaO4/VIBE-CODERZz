// models/Application.js — someone applying to an open role on a project
const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
  project:   { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  roleId:    { type: mongoose.Schema.Types.ObjectId, required: true },
  roleTitle: { type: String, required: true },       // copied so it survives role edits
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  college:   { type: String, required: true, lowercase: true },
  message:   { type: String, required: true, maxlength: 1000 },
  status:    { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// One application per person per role
ApplicationSchema.index({ project: 1, roleId: 1, applicant: 1 }, { unique: true });
ApplicationSchema.index({ owner: 1, createdAt: -1 });
ApplicationSchema.index({ applicant: 1, createdAt: -1 });

module.exports = mongoose.model('Application', ApplicationSchema);

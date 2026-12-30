// models/Project.js — a project or startup posted by a college member
const mongoose = require('mongoose');

const RoleSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true, maxlength: 80 },  // "Frontend developer"
  description: { type: String, default: '', maxlength: 500 },
  skills:      [String],
  commitment:  { type: String, default: '' },   // "5 hrs/week", "Full-time", "Paid internship"…
  open:        { type: Boolean, default: true },
});

const ProjectSchema = new mongoose.Schema({
  owner:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  college:     { type: String, required: true, lowercase: true },
  kind:        { type: String, enum: ['project', 'startup'], default: 'project' },
  title:       { type: String, required: true, trim: true, maxlength: 100 },
  tagline:     { type: String, default: '', maxlength: 160 },
  description: { type: String, default: '', maxlength: 4000 },
  stage:       { type: String, enum: ['idea', 'building', 'launched'], default: 'building' },
  techStack:   [String],
  links: {
    website: String,
    github:  String,
  },
  roles:     [RoleSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

ProjectSchema.index({ college: 1, createdAt: -1 });
ProjectSchema.index({ owner: 1 });

module.exports = mongoose.model('Project', ProjectSchema);

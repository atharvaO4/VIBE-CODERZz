// models/Event.js
const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  desc:      String,
  type:      { type: String, enum: ['Workshop','Hackathon','Masterclass','Bootcamp','Event'], default: 'Event' },
  date:      { type: Date, required: true },
  postedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  college:   { type: String, lowercase: true, index: true },
  location:  { type: String, default: '' },   // "Main auditorium" / "Online"
  link:      { type: String, default: '' },   // registration / meeting link
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', EventSchema);


// ──────────────────────────────────────────
// models/Message.js
const MessageSchema = new mongoose.Schema({
  from:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text:      { type: String, required: true },
  read:      { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Fast lookup of a conversation between two users, oldest first
MessageSchema.index({ from: 1, to: 1, createdAt: 1 });

mongoose.model('Message', MessageSchema);

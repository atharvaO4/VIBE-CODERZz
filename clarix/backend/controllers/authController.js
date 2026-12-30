// controllers/authController.js — Google sign-in with a college account only
const jwt  = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Optional allow-list, e.g. ALLOWED_COLLEGE_DOMAINS="vit.edu.in,iitb.ac.in".
// When empty, any Google Workspace (organization) domain is accepted.
const allowedDomains = (process.env.ALLOWED_COLLEGE_DOMAINS || '')
  .split(',').map(d => d.trim().toLowerCase()).filter(Boolean);

// Consumer email providers are never a college, even if they somehow carry an hd claim
const CONSUMER_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.in', 'outlook.com', 'hotmail.com',
  'live.com', 'icloud.com', 'me.com', 'protonmail.com', 'proton.me', 'rediffmail.com', 'aol.com',
]);

const isAllowedDomain = (domain) => {
  if (!domain || CONSUMER_DOMAINS.has(domain)) return false;
  if (allowedDomains.length === 0) return true;
  // allow exact match or a subdomain (students.vit.edu.in → vit.edu.in)
  return allowedDomains.some(d => domain === d || domain.endsWith('.' + d));
};

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// Shape sent to the frontend for the logged-in user
const selfUser = (u) => ({
  id: u._id, _id: u._id, name: u.name, email: u.email, avatar: u.avatar, college: u.college,
  onboarded: u.onboarded, status: u.status, headline: u.headline, branch: u.branch, year: u.year,
  gradYear: u.gradYear, company: u.company, bio: u.bio, skills: u.skills, links: u.links || {},
  lookingFor: u.lookingFor, openToMentor: u.openToMentor,
});
exports.selfUser = selfUser;

// @route  POST /api/auth/google
exports.googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential)
      return res.status(400).json({ success: false, message: 'Google credential missing.' });

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
      payload = ticket.getPayload();
    } catch (e) {
      return res.status(401).json({ success: false, message: 'Google sign-in could not be verified. Please try again.' });
    }

    const { sub, email, name, picture, email_verified, hd } = payload;
    if (!email || !email_verified)
      return res.status(401).json({ success: false, message: 'Your Google email is not verified.' });

    // `hd` (hosted domain) is only present for Google Workspace accounts, i.e. organization
    // emails like name@college.edu.in. Personal @gmail.com accounts don't have it.
    const domain = (hd || '').toLowerCase();
    if (!isAllowedDomain(domain)) {
      return res.status(403).json({
        success: false,
        code: 'NOT_COLLEGE_ACCOUNT',
        message: domain
          ? `${domain} isn't an allowed college domain. Please sign in with your college Google account.`
          : 'Please sign in with your college Google account (e.g. name@yourcollege.edu.in), not a personal Gmail.',
      });
    }

    const lowerEmail = email.toLowerCase();
    let user = await User.findOne({ $or: [{ googleId: sub }, { email: lowerEmail }] });

    if (!user) {
      user = await User.create({
        name: name || lowerEmail.split('@')[0],
        email: lowerEmail,
        googleId: sub,
        avatar: picture || '',
        college: domain,
      });
    } else {
      // keep identity fields in sync with Google
      user.googleId = sub;
      user.college  = domain;
      if (picture) user.avatar = picture;
      await user.save();
    }

    res.json({ success: true, token: signToken(user._id), user: selfUser(user) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Google sign-in failed.' });
  }
};

// @route  GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, user: selfUser(req.user) });
};

// utils/clean.js — small input sanitizers shared by routes

// Trimmed string, capped length ('' if not a string)
exports.str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Array of short unique strings; accepts an array or a comma-separated string
exports.list = (v, maxItems = 20, maxLen = 40) => {
  const arr = Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : [];
  const out = [];
  for (const item of arr) {
    const s = typeof item === 'string' ? item.trim().slice(0, maxLen) : '';
    if (s && !out.some(o => o.toLowerCase() === s.toLowerCase())) out.push(s);
    if (out.length >= maxItems) break;
  }
  return out;
};

// Only http(s) URLs are kept, so links can't run scripts (javascript:...)
exports.url = (v) => {
  const s = exports.str(v, 300);
  if (!s) return '';
  const withProto = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  try {
    const u = new URL(withProto);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : '';
  } catch { return ''; }
};

// Escape user text before using it inside a RegExp search
exports.escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Public fields of another user (no email unless same college — callers already scope by college)
exports.PUBLIC_USER = 'name email avatar college status headline branch year gradYear company bio skills links lookingFor openToMentor createdAt';
exports.CARD_USER   = 'name avatar status headline branch year gradYear company skills openToMentor';

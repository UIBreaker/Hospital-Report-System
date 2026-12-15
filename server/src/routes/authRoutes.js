const express = require('express');
const router = express.Router();
const { login, getMe } = require('../controllers/authController');
const { register, requestPasswordReset, changePassword } = require('../controllers/userManageController');
const { getProfile, updateProfile, updateAvatar, updateSignature } = require('../controllers/profileController');
const { auth } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

// Only dismisses the migration notice. No account or login token is issued.
const noticeHash = process.env.NOTICE_PASSWORD_HASH || '$2b$12$Mo0Z4uNbKDDB7ai7fRaHAe46ze8wfO8zx6IQp0yJbdBz8cAUUU.a.';
const attempts = new Map();
router.post('/unlock-notice', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const password = req.body?.password;
  if (typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
    return res.sendStatus(400);
  }
  const ip = process.env.VERCEL ? req.get('x-vercel-forwarded-for') || req.ip : req.ip;
  const count = attempts.get(ip) || 0;
  if (count >= 5) return res.sendStatus(429);
  if (!count) setTimeout(() => attempts.delete(ip), 60000).unref();
  attempts.set(ip, count + 1);
  if (!await bcrypt.compare(password, noticeHash)) return res.sendStatus(403);
  return res.json({ unlocked: true, pass: require('../middleware/migrationNotice').issuePass() });
});

router.post('/login', login);
router.get('/me', auth, getMe);
router.post('/register', register);
router.post('/forgot-password', requestPasswordReset);
router.post('/change-password', changePassword);

// User Profile Endpoints
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.post('/profile/avatar', auth, updateAvatar);
router.post('/profile/signature', auth, updateSignature);

module.exports = router;

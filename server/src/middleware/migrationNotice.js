const { randomBytes, createHmac } = require('node:crypto');
const jwt = require('jsonwebtoken');

// A notice pass must never be accepted as a user login token.
const key = createHmac('sha256', process.env.NOTICE_SECRET || process.env.JWT_SECRET || randomBytes(32))
  .update('migration-notice-v1').digest();
const issuePass = () => jwt.sign({ purpose: 'notice' }, key, { expiresIn: '8h' });

function requireNoticePass(req, res, next) {
  if (!process.env.VERCEL && ['giaoban-ttytbinhlong.local', '192.168.1.8'].includes(req.hostname)) {
    return next();
  }
  if (req.method === 'POST' && req.path === '/auth/unlock-notice') return next();
  res.set('Cache-Control', 'private, no-store');
  try {
    const pass = jwt.verify(req.get('X-Notice-Pass'), key, { algorithms: ['HS256'] });
    req.noticePass = pass;
  } catch {
    const writing = !['GET', 'HEAD'].includes(req.method);
    const message = 'Hệ thống đã chuyển về https://giaoban-ttytbinhlong.local/ (dự phòng https://192.168.1.8:3019/).';
    // Legacy clients redirect immediately on 401. Keep unsaved forms available for recovery.
    return res.status(writing ? 409 : 401).json({
      success: false, code: 'SERVER_MIGRATED',
      error: writing
        ? message + ' Thao tác chưa được thực hiện. Vui lòng giữ lại nội dung đang nhập trước khi tải lại trang.'
        : message,
    });
  }
  next();
}

module.exports = { issuePass, requireNoticePass };

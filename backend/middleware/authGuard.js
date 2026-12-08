const jwt = require('jsonwebtoken');

module.exports = function authGuard(req, res, next) {
  const header = req.get('Authorization') || '';
  const match = /^Bearer (\S+)$/i.exec(header);
  if (!match) {
    return res.status(401).json({ success: false, message: 'A Bearer token is required.' });
  }

  try {
    const token = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id: token.id, role: token.role };
  } catch {
    return res.status(401).json({ success: false, message: 'Token is invalid or expired.' });
  }
  next();
};

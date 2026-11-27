const jwt = require('jsonwebtoken');

const getJwtSecret = () => process.env.JWT_SECRET || 'skinmatch_final205_jwt_secret_key_2026';

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

/**
 * Requires a valid JWT token (Member or Admin).
 */
function authenticateToken(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'กรุณาเข้าสู่ระบบก่อนใช้งานฟังก์ชันนี้ (Authentication Required)' });
  }
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'เซสชันหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่' });
  }
}

/**
 * Optional auth for Guest-accessible routes that enrich output if logged in (e.g. showing user allergen badges).
 */
function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    req.user = { role: 'guest' };
    return next();
  }
  try {
    req.user = jwt.verify(token, getJwtSecret());
  } catch (_err) {
    req.user = { role: 'guest' };
  }
  next();
}

/**
 * Role-Based Access Control (RBAC) enforcement middleware.
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    const userRole = req.user ? req.user.role : 'guest';
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        error: `สิทธิ์การเข้าถึงถูกปฏิเสธ (RBAC Forbidden): เฉพาะบทบาท [${allowedRoles.join(', ')}] เท่านั้น`
      });
    }
    next();
  };
}

module.exports = {
  getJwtSecret,
  authenticateToken,
  optionalAuth,
  authorizeRoles
};

/**
 * Protects admin-only routes (listing leads) with a shared secret key.
 * Send header: x-admin-key: <ADMIN_API_KEY>
 */
function adminAuth(req, res, next) {
  const key = req.headers['x-admin-key'];
  if (!process.env.ADMIN_API_KEY) {
    return res.status(503).json({ success: false, message: 'Server misconfigured: ADMIN_API_KEY not set' });
  }
  if (!key || key !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  next();
}

module.exports = adminAuth;

// Middleware to verify client identity and check permissions (Authentication/Authorization)

const API_TOKEN = process.env.API_TOKEN || 'grounded-user-token-2026';

function authenticate(req, res, next) {
  // GET requests are safe, allowed for reading state
  if (req.method === 'GET') {
    return next();
  }

  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ error: 'Authentication token is required' });
  }

  const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : authHeader;

  if (token !== API_TOKEN) {
    return res.status(403).json({ error: 'Unauthorized: Invalid token' });
  }

  next();
}

module.exports = {
  authenticate
};

const jwt = require("jsonwebtoken");

/**
 * requireAuth
 * -----------------------------------------------------------------------
 * Verifies the Bearer token from the Authorization header and attaches
 * the decoded user id to `req.userId`. Used to protect routes like
 * library mutations that should not be reachable anonymously.
 * -----------------------------------------------------------------------
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "missing authorization token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.sub;
    next();
  } catch (err) {
    return res.status(401).json({ error: "invalid or expired token" });
  }
}

module.exports = requireAuth;

const { verifyToken } = require("../utils/jwt");

/**
 * Reads the JWT from the httpOnly cookie (preferred) or an Authorization
 * header (fallback, useful for non-browser clients), verifies it, and
 * attaches { id, email } to req.user.
 */
function requireAuth(req, res, next) {
  let token = req.cookies && req.cookies.token;

  if (!token) {
    const header = req.headers.authorization || "";
    if (header.startsWith("Bearer ")) {
      token = header.slice(7);
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, error: "Not authenticated." });
  }

  try {
    const decoded = verifyToken(token);
    req.user = { id: decoded.id, email: decoded.email };
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: "Invalid or expired session." });
  }
}

module.exports = { requireAuth };

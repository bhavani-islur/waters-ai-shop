// authmiddleware.js
const jwt = require("jsonwebtoken");

function authenticateToken(req, res, next) {
  //Session check
  if (req.session && req.session.userId) {
    req.user = { id: req.session.userId, role: req.session.role };
    return next();
  }

  // JWT check
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Not authenticated" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = authenticateToken ;

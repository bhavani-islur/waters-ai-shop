// mockAuth.js
function authenticateSession(req, res, next) {
  // Mock a user object so routes can work
  req.user = { id: 1, role: 'user' };
  next();
}

module.exports = { authenticateSession };

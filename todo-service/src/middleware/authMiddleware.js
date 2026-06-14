const axios = require('axios');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    // Forward token to Auth Service for verification
    const response = await axios.get(
      `${process.env.AUTH_SERVICE_URL}/api/auth/verify`,
      {
        headers: { Authorization: authHeader },
      }
    );

    // Attach verified user to request
    req.user = response.data.user;
    next();
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data.message || 'Authentication failed',
      });
    }
    return res.status(503).json({
      success: false,
      message: 'Auth service unavailable. Please try again later.',
    });
  }
};

module.exports = { protect };

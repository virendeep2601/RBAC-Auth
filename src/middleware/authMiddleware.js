const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const { client: redis } = require('../config/redis');

module.exports = async (req, res, next) => {

  try {

    const token =req.cookies.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const isBlacklisted = await redis.get(`blacklist:${hashedToken}`);

    if (isBlacklisted) {
      return res.status(401).json({
        success: false,
        message: 'Session expired'
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;

    next();

  } catch (error) {

    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};
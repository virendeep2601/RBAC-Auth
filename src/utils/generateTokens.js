const jwt = require('jsonwebtoken');

const generateAccessToken = (user) => {

  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      type: 'access'
    },
    process.env.JWT_SECRET,
    {
      expiresIn:
        process.env.JWT_EXPIRES_IN
    }
  );
};

const generateRefreshToken = (user) => {

  return jwt.sign(
    {
      id: user.id,
      type: 'refresh'
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn:
        process.env.JWT_REFRESH_EXPIRES_IN
    }
  );
};

module.exports = {
  generateAccessToken,
  generateRefreshToken
};
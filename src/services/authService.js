const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const User = require('../models/user');
const { client: redis } = require('../config/redis');
const sendEmail = require('../utils/sendEmail');

const {generateAccessToken,generateRefreshToken} = require('../utils/generateTokens');



const register = async ({name,email,password}) => {

  email = email.toLowerCase();

  const existingUser = await User.findOne({where: { email }});

  if (existingUser) {
    throw new Error('User already exists');
  }

  const hashedPassword = await bcrypt.hash(password,10);

  const user = await User.create({name,email,password: hashedPassword,role: 'user'});

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
};

const login = async ({email,password}) => {

  email = email.toLowerCase();

  const user = await User.findOne({where: { email }});

  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password,user.password);

  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  if (user.twoFactorEnabled) {

      //generate otp
    const otp =Math.floor(100000 + Math.random() * 900000).toString();

     // Store OTP in Redis
    await redis.set(`otp:${user.id}`,otp,
      {
        EX: 300
      }
    );

     // Send OTP Email
    await sendEmail({
      to: user.email,

      subject: 'Your OTP Code',

      text: `Your OTP is ${otp}`
    });

    return {
      requires2FA: true,
      userId: user.id
    };
  }
  const accessToken = generateAccessToken(user);

  const refreshToken = generateRefreshToken(user);

  const hashedRefreshToken = crypto
      .createHash('sha256')
      .update(refreshToken)
      .digest('hex');

  await redis.set(`refresh:${user.id}`,hashedRefreshToken,
    {
      EX: 7 * 24 * 60 * 60
    }
  );

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name, 
      email: user.email,
      role: user.role
    }
  };
};

const refreshToken = async (incomingRefreshToken) => {

  let decoded;

  try {
    decoded = jwt.verify(incomingRefreshToken,process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new Error('Invalid refresh token');
  }

  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type');
  }

  const user = await User.findByPk(decoded.id);

  if (!user) {
    throw new Error('User not found');
  }

  const storedToken = await redis.get(`refresh:${user.id}`
);

  const hashedIncomingToken = crypto
    .createHash('sha256')
    .update(incomingRefreshToken)
    .digest('hex');

  if (!storedToken ||storedToken !== hashedIncomingToken) {
    throw new Error('Refresh token mismatch');
  }

  const newAccessToken =generateAccessToken(user);
  return {
    accessToken: newAccessToken
  };
};

const forgotPassword = async (email) => {

  email = email.toLowerCase();

  const user = await User.findOne({where: { email }});

  if (!user) {
    throw new Error('User not found');
  }

  const resetToken = crypto.randomBytes(32).toString('hex');

  const hashedResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  await redis.set(`reset:${hashedResetToken}`,user.id,
    {
      EX: 15 * 60
    }
  );

  const resetURL =`${process.env.CLIENT_URL}/reset-password/${resetToken}`; //Reset URL

  await sendEmail({
  to: user.email,

  subject: 'Password Reset',

  text: `Reset your password using this link: ${resetURL}`
});
return true;
};

const resetPassword = async (token,password) => {

  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  const userId = await redis.get(
    `reset:${hashedToken}`
  );

  if (!userId) {
    throw new Error('Invalid or expired token');
  }

  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error('User not found');
  }

  const hashedPassword =await bcrypt.hash(password, 10);

  user.password = hashedPassword;

  await user.save();

  await redis.del(`reset:${hashedToken}`);

  return true;
};

const enable2FA = async (userId) => {

  const user =
    await User.findByPk(userId);

  if (!user) {
    throw new Error('User not found');
  }

  user.twoFactorEnabled = true;

  await user.save();

  return true;
};


const disable2FA = async (userId) => {

  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error('User not found');
  }

  user.twoFactorEnabled = false;

  await user.save();

  return true;
};


const verifyOTP = async ({userId,otp}) => {

  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error('User not found');
  }

  const storedOTP = await redis.get(`otp:${user.id}`);

  if (!storedOTP) {
    throw new Error('OTP expired');
  }

  if (storedOTP !== otp) {
    throw new Error('Invalid OTP');
  }

  await redis.del(`otp:${user.id}`);


  const accessToken = generateAccessToken(user);

  const refreshToken = generateRefreshToken(user);

  const hashedRefreshToken = crypto
      .createHash('sha256')
      .update(refreshToken)
      .digest('hex');

  await redis.set(`refresh:${user.id}`,hashedRefreshToken,
    {
      EX: 7 * 24 * 60 * 60
    }
  );

  return {accessToken,refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};

module.exports = {
  register,
  login,
  refreshToken,
  forgotPassword,
  resetPassword,
  enable2FA,
  disable2FA,
  verifyOTP
};
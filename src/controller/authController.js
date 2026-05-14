const crypto = require("crypto");

const service = require("../services/authService");
const { client: redis } = require('../config/redis');

const {cookieOptions,refreshCookieOptions} = require('../utils/cookieOptions');

exports.register = async (req, res) => {
  const user = await service.register(req.body);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

exports.login = async (req, res) => {

  const result =
    await service.login(req.body);

  if (result.requires2FA) {

    return res.status(200).json({
      success: true,
      requires2FA: true,
      message: 'OTP sent successfully',
      userId: result.userId
    });
  }

  //Set cookies 
  res.cookie(
    'token',
    result.accessToken,
    cookieOptions
  );

  res.cookie(
    'refreshToken',
    result.refreshToken,
    refreshCookieOptions
  );

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result.user
  });
};

exports.logout = async (req, res) => {
  const token = req.cookies.token;
  const refreshToken = req.cookies.refreshToken;

  if (token) {
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    await redis.set(`blacklist:${hashedToken}`, "true", {
      EX: 15 * 60,
    });
  }

  if (refreshToken && req.user?.id) {
    await redis.del(`refresh:${req.user.id}`);
  }

  res.clearCookie("token", cookieOptions);

  res.clearCookie("refreshToken", refreshCookieOptions);

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

exports.refreshToken = async (req, res) => {
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: "Refresh token missing",
    });
  }

  const result = await service.refreshToken(refreshToken);

  res.cookie("token", result.accessToken, cookieOptions);

  res.status(200).json({
    success: true,
    message: "Token refreshed successfully",
  });
};

exports.forgotPassword = async (req, res) => {
  await service.forgotPassword(req.body.email);

  res.status(200).json({
    success: true,
    message: "Password reset link sent",
  });
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;

  await service.resetPassword(token, password);

  res.status(200).json({
    success: true,
    message: "Password reset successful",
  });
};

exports.enable2FA = async (req, res) => {
  await service.enable2FA(req.user.id);

  res.status(200).json({
    success: true,
    message: "2FA enabled successfully",
  });
};

exports.disable2FA = async (req, res) => {
  await service.disable2FA(req.user.id);

  res.status(200).json({
    success: true,
    message: "2FA disabled successfully",
  });
};

exports.verifyOTP = async (req, res) => {
  const result = await service.verifyOTP(req.body);

  res.cookie("token", result.accessToken, cookieOptions);

  res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

  res.status(200).json({
    success: true,
    message: "2FA verification successful",
    data: result.user,
  });
};

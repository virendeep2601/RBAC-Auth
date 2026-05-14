const Joi = require('joi');

exports.registerSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(3)
    .max(20)
    .required(),

  email: Joi.string()
    .email()
    .required(),

  password: Joi.string()
    .min(6)
    .max(20)
    .required()
});

exports.loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required(),

  password: Joi.string()
    .required()
});

exports.refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required()
});
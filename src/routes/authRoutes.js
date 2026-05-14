const router = require('express').Router();

const authController = require('../controller/authController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const {registerSchema,loginSchema,refreshTokenSchema} = require('../validation/authValidation');

const { authLimiter } = require('../middleware/rateLimiter');

const asyncHandler = require('express-async-handler');


router.post('/register',validate(registerSchema),asyncHandler(authController.register));

router.post('/login',authLimiter,validate(loginSchema),asyncHandler(authController.login));

router.post('/logout',authMiddleware,asyncHandler(authController.logout));

router.post('/refresh-token',asyncHandler(authController.refreshToken));

router.post('/forgot-password',asyncHandler(authController.forgotPassword));

router.post('/reset-password',asyncHandler(authController.resetPassword));

router.post('/enable-2fa',authMiddleware,asyncHandler(authController.enable2FA));

router.post('/disable-2fa',authMiddleware,asyncHandler(authController.disable2FA));

router.post('/verify-otp',asyncHandler(authController.verifyOTP));


module.exports = router;
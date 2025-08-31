const { signup, sendOtp, login, resetPassword, refreshToken, verifyOtp } = require('../Controller/auth');
const { signupValidation, loginValidation, resetPassValidation, userVerificationValidation } = require('../Middleware/authValidation');

const router = require('express').Router();

router.post('/send-otp', sendOtp);
router.post('/signup', signupValidation, signup);
router.post('/login', loginValidation, login);
router.post('/reset-password', resetPassValidation, resetPassword);
router.post('/refresh-token', refreshToken);
router.post('/verify-otp', userVerificationValidation, verifyOtp);

module.exports = router;
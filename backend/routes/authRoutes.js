const express = require("express");
const router = express.Router();
const {
  register,
  resendRegisterOtp,
  login,
  sendForgotOTP,
  resendForgotOTP,
  verifyForgotOTP,
} = require("../controllers/authController");
const verifyToken = require("../middlewares/authMiddleware");
const { verifyOTP } = require("../controllers/otpController");

router.post("/register", register);
router.post("/resend-register-otp", resendRegisterOtp);
router.post("/verifyOTP", verifyOTP);
router.post("/login", login);
router.post("/send-forgot-otp", sendForgotOTP);
router.post("/resend-forgot-otp", resendForgotOTP);
router.post("/verify-forgot-otp", verifyForgotOTP);

router.get("/profile", verifyToken, (req, res) => {
  res.status(200).json({ message: "Protected route", user: req.user });
});

module.exports = router;

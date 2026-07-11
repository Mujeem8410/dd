const User = require("../models/User");
const bcrypt = require("bcryptjs");
const sendOTP = require("../utils/sendOTP");
const jwt = require("jsonwebtoken");
const sendFpassMail = require("../utils/sendFpassMail");
const {
  PASSWORD_POLICY_MESSAGE,
  isValidPassword,
} = require("../utils/passwordPolicy");
const {
  OTP_TTL_MS,
  deletePurposeOtps,
  issueOtp,
  normalizeEmail,
  verifyOtpRecord,
} = require("../utils/otpService");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({ message: PASSWORD_POLICY_MESSAGE });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Email already registered. Please login." });
    }

    const otpResult = await issueOtp({
      email: normalizedEmail,
      purpose: "register",
      userName: name,
      sendEmail: sendOTP,
    });

    if (!otpResult.ok) {
      return res.status(429).json({
        message: "OTP already sent. Please wait before requesting again.",
        resendAfter: Math.ceil(otpResult.retryAfterMs / 1000),
      });
    }

    return res.status(200).json({
      message: "OTP sent to your email",
      email: normalizedEmail,
      role,
      resendAfter: Math.ceil(OTP_TTL_MS / 1000),
    });
  } catch (err) {
    console.error("Registration error:", err);
    return res
      .status(500)
      .json({ message: "Error sending OTP", error: err.message });
  }
};

exports.resendRegisterOtp = async (req, res) => {
  try {
    const { email, name } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required" });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Email already registered. Please login." });
    }

    const otpResult = await issueOtp({
      email: normalizedEmail,
      purpose: "register",
      userName: name || "User",
      sendEmail: sendOTP,
    });

    if (!otpResult.ok) {
      return res.status(429).json({
        message: "You can resend OTP after 3 minutes.",
        resendAfter: Math.ceil(otpResult.retryAfterMs / 1000),
      });
    }

    return res.status(200).json({
      message: "OTP resent to your email",
      resendAfter: Math.ceil(OTP_TTL_MS / 1000),
    });
  } catch (err) {
    console.error("Resend register OTP error:", err);
    return res
      .status(500)
      .json({ message: "Failed to resend OTP", error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: normalizeEmail(email) });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    if (user.role === "doctor" && !user.isApproved) {
      return res.status(403).json({ message: "Doctor not approved yet by Admin." });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "2d" }
    );

    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        mobile: user.mobile,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

exports.sendForgotOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(400).json({ message: "Email not found" });
    }

    const otpResult = await issueOtp({
      email: normalizedEmail,
      purpose: "forgot-password",
      userName: user.name,
      sendEmail: sendFpassMail,
    });

    if (!otpResult.ok) {
      return res.status(429).json({
        message: "OTP already sent. Please wait before requesting again.",
        resendAfter: Math.ceil(otpResult.retryAfterMs / 1000),
      });
    }

    return res.status(200).json({
      message: "OTP sent to your email",
      resendAfter: Math.ceil(OTP_TTL_MS / 1000),
    });
  } catch (err) {
    console.error("OTP send error:", err);
    return res
      .status(500)
      .json({ message: "Failed to send OTP", error: err.message });
  }
};

exports.resendForgotOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(400).json({ message: "Email not found" });
    }

    const otpResult = await issueOtp({
      email: normalizedEmail,
      purpose: "forgot-password",
      userName: user.name,
      sendEmail: sendFpassMail,
    });

    if (!otpResult.ok) {
      return res.status(429).json({
        message: "You can resend OTP after 3 minutes.",
        resendAfter: Math.ceil(otpResult.retryAfterMs / 1000),
      });
    }

    return res.status(200).json({
      message: "OTP resent to your email",
      resendAfter: Math.ceil(OTP_TTL_MS / 1000),
    });
  } catch (err) {
    console.error("Resend forgot OTP error:", err);
    return res
      .status(500)
      .json({ message: "Failed to resend OTP", error: err.message });
  }
};

exports.verifyForgotOTP = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!/^\d{6}$/.test(String(otp || ""))) {
      return res.status(400).json({ message: "OTP must be exactly 6 digits." });
    }

    if (!isValidPassword(newPassword)) {
      return res.status(400).json({ message: PASSWORD_POLICY_MESSAGE });
    }

    const otpCheck = await verifyOtpRecord({
      email: normalizedEmail,
      otp: String(otp),
      purpose: "forgot-password",
    });

    if (!otpCheck.ok) {
      return res.status(400).json({ message: otpCheck.message });
    }

    const oldPassword = await User.findOne({ email: normalizedEmail }).select(
      "password"
    );

    if (!oldPassword) {
      return res.status(400).json({ message: "Email not found" });
    }

    const isMatch = await bcrypt.compare(newPassword, oldPassword.password);

    if (isMatch) {
      return res
        .status(400)
        .json({ message: "New and Old passwords cannot be the same" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await User.findOneAndUpdate(
      { email: normalizedEmail },
      { password: hashed }
    );
    await deletePurposeOtps(normalizedEmail, "forgot-password");

    res.status(200).json({ message: "Password reset successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to reset password", error: err.message });
  }
};

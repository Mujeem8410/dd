const Otp = require("../models/Otp");

const OTP_TTL_MS = 3 * 60 * 1000;

const normalizeEmail = (email = "") => email.trim().toLowerCase();

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const getRetryAfterMs = (createdAt) => {
  const ageMs = Date.now() - new Date(createdAt).getTime();
  return Math.max(0, OTP_TTL_MS - ageMs);
};

const deletePurposeOtps = async (email, purpose) => {
  await Otp.deleteMany({ email: normalizeEmail(email), purpose });
};

const issueOtp = async ({ email, purpose, sendEmail, userName }) => {
  const normalizedEmail = normalizeEmail(email);
  const existingOtp = await Otp.findOne({
    email: normalizedEmail,
    purpose,
  }).sort({ createdAt: -1 });

  if (existingOtp) {
    const retryAfterMs = getRetryAfterMs(existingOtp.createdAt);

    if (retryAfterMs > 0) {
      return {
        ok: false,
        retryAfterMs,
      };
    }

    await deletePurposeOtps(normalizedEmail, purpose);
  }

  const otp = generateOtp();

  await Otp.create({
    email: normalizedEmail,
    otp,
    purpose,
  });

  await sendEmail(normalizedEmail, otp, userName);

  return {
    ok: true,
    expiresInMs: OTP_TTL_MS,
  };
};

const verifyOtpRecord = async ({ email, otp, purpose }) => {
  const normalizedEmail = normalizeEmail(email);
  const otpRecord = await Otp.findOne({
    email: normalizedEmail,
    otp,
    purpose,
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    return {
      ok: false,
      message: "Invalid or expired OTP",
    };
  }

  const retryAfterMs = getRetryAfterMs(otpRecord.createdAt);

  if (retryAfterMs === 0) {
    await deletePurposeOtps(normalizedEmail, purpose);
    return {
      ok: false,
      message: "OTP expired. Please request a new one.",
    };
  }

  return {
    ok: true,
    otpRecord,
  };
};

module.exports = {
  OTP_TTL_MS,
  deletePurposeOtps,
  issueOtp,
  normalizeEmail,
  verifyOtpRecord,
};

const User = require("../models/User");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs")

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp, name, password, role, specialization } = req.body;
    const existing = await Otp.findOne({ email: email.toLowerCase(), otp });
    if (!existing) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // OTP is valid, delete it
    await Otp.deleteMany({ email: email.toLowerCase() });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      specialization: role === "doctor" ? specialization : undefined,
    });

    await newUser.save();

    res.status(201).json({ message: "User verified and registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to verify OTP", error: err.message });
  }

};

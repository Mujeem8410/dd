const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  deletePurposeOtps,
  normalizeEmail,
  verifyOtpRecord,
} = require("../utils/otpService");
const {
  PASSWORD_POLICY_MESSAGE,
  isValidPassword,
} = require("../utils/passwordPolicy");

exports.verifyOTP = async (req, res) => {
  try {
    const {
      email,
      otp,
      name,
      mobile,
      password,
      role,
      specialization,
      availability,
      clinicName,
      clinicAddress,
      city,
      pincode,
      phone,
      experience,
      qualification,
      consultationFee,
    } = req.body;

    if (!email || !otp || !name || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!/^\d{6}$/.test(String(otp || ""))) {
      return res.status(400).json({ message: "OTP must be exactly 6 digits." });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({ message: PASSWORD_POLICY_MESSAGE });
    }

    const otpCheck = await verifyOtpRecord({
      email,
      otp: String(otp),
      purpose: "register",
    });

    if (!otpCheck.ok) {
      return res.status(400).json({ message: otpCheck.message });
    }

    if (role === "doctor") {
      if (!specialization) {
        return res
          .status(400)
          .json({ message: "Specialization is required for doctors" });
      }
      if (!availability || !Array.isArray(availability) || availability.length === 0) {
        return res
          .status(400)
          .json({ message: "Availability slots are required for doctors" });
      }

      if (!clinicName || !clinicAddress || !city || !pincode) {
        return res
          .status(400)
          .json({ message: "Clinic details are required for doctors" });
      }
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const userData = {
      name,
      email: normalizeEmail(email),
      mobile: mobile || "",
      password: hashedPassword,
      role,
      ...(role === "doctor" && {
        specialization,
        availability,
        clinicName: clinicName || "",
        clinicAddress: clinicAddress || "",
        city: city || "",
        pincode: pincode || "",
        phone: phone || "",
        experience: experience || "",
        qualification: qualification || "",
        consultationFee: consultationFee || 500,
      }),
    };

    const user = await User.create(userData);
    await deletePurposeOtps(email, "register");
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "2d" }
    );

    return res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialization: user.specialization,
        availability: user.availability,
        ...(role === "doctor" && {
          clinicName: user.clinicName,
          clinicAddress: user.clinicAddress,
          city: user.city,
          consultationFee: user.consultationFee,
        }),
      },
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Error verifying OTP", error: err.message });
  }
};

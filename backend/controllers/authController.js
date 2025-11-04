
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const sendOTP = require("../utils/sendOTP");
const Otp = require("../models/Otp");
const jwt = require("jsonwebtoken");
const otpStore = require("../utils/otpStore");
const sendFpassMail = require("../utils/sendFpassMail");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
  

  
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "Email already in use" });
    }

    
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    
    await Otp.create({ 
      email: email.toLowerCase(), 
      otp
    });

    
    setTimeout(async () => {
      try {
        await sendOTP(email, otp, "User");
      } catch (error) {
        console.error("Error sending OTP:", error);
      }
    }, 0);

    return res.status(200).json({ 
      message: "OTP sent to your email", 
      email,
      role 
    });
  } catch (err) {
    console.error("Registration error:", err);
    return res.status(500).json({ message: "Error sending OTP", error: err.message });
  }
};


// POST /api/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "2d",
    });

    if (user.role === "doctor" && !user.isApproved) {
      return res.status(403).json({ message: "Doctor not approved yet by Admin." });
    }


    res.status(200).json({ token, user: { id: user._id, name: user.name,email:user.email ,role: user.role, profileImage: user.profileImage,mobile:user.mobile } });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};






// Send OTP
exports.sendForgotOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Email not found" });

    const otp = Math.floor(100000 + Math.random() * 900000);
    otpStore[email] = { otp, createdAt: Date.now() };

    setTimeout(async () => {

      try {
        await sendFpassMail(email, otp, user.name);

      } catch (error) {
        console.error("Error sending OTP:", error);
        return res.status(500).json({ message: "Failed to send OTP", error: error.message });

      }
    })
    res.status(200).json({ message: "OTP sent to your email" });
  } catch (err) {
    console.error("OTP send error:", err);
    res.status(500).json({ message: "Failed to send OTP", error: err.message });
  }
};

// Verify OTP and reset password
exports.verifyForgotOTP = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const entry = otpStore[email];
    if (!entry || entry.otp != otp) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const oldPassword = await User.findOne({ email }).select("password");
    const oldp = oldPassword.password;
    const isMatch = await bcrypt.compare(newPassword, oldp);

    if (isMatch) {

      return res.status(400).json({ message: "New and Old passwords cannot be the same" });
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    await User.findOneAndUpdate({ email }, { password: hashed });
    delete otpStore[email];

    res.status(200).json({ message: "Password reset successfully" });
  }
  catch (err) {
    res.status(500).json({ message: "Failed to reset password", error: err.message });
  }
};

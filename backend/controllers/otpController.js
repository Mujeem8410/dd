const User = require("../models/User");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs")

exports.verifyOTP = async (req, res) => {
  try {
   
    const { email, otp, name, password, role, specialization, availability } = req.body;
    

    if (!email || !otp || !name || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    
    const otpRecord = await Otp.findOne({ 
      email: email.toLowerCase(), 
      otp 
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    
    if (role === "doctor") {
      if (!specialization) {
        return res.status(400).json({ message: "Specialization is required for doctors" });
      }
      if (!availability || !Array.isArray(availability) || availability.length === 0) {
        return res.status(400).json({ message: "Availability slots are required for doctors" });
      }
    }

    
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    
    const userData = {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      ...(role === "doctor" && { 
        specialization,
        availability: availability 
      })
    };

    console.log("Final User Data to Save:", userData);

    
    const user = await User.create(userData);

    
    await Otp.deleteOne({ _id: otpRecord._id });

    console.log("User Created Successfully:", user);

    return res.status(201).json({
      message: "Account created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialization: user.specialization,
        availability: user.availability
      }
    });

  } catch (err) {
    console.error("OTP verification error:", err);
    return res.status(500).json({ message: "Error verifying OTP", error: err.message });
  }
};
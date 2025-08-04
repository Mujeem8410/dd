const User = require("../models/User");
const bcrypt = require("bcryptjs");

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch {
    res.status(500).json({ message: "Failed to get profile" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name },
      { new: true }
    ).select("-password");

    res.json(user);
  } catch {
    res.status(500).json({ message: "Update failed" });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { current, newPass } = req.body;
    const user = await User.findById(req.user.id);
    const match = await bcrypt.compare(current, user.password);
    if (!match) return res.status(400).json({ message: "Incorrect current password" });

    user.password = await bcrypt.hash(newPass, 10);
    await user.save();
    res.json({ message: "Password updated" });
  } catch {
    res.status(500).json({ message: "Password change failed" });
  }
};

exports.updateProfilePic = async (req, res) => {
  try {
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: "Image upload failed" });
    }

    // Save Cloudinary image URL to DB
    const updated = await User.findByIdAndUpdate(
      req.user.id,
      { profileImage: req.file.path }, // this is cloudinary image URL
      { new: true }
    ).select("-password");

    res.status(200).json(updated);
  } catch (err) {
    console.error("Upload error:", err.message);
    res.status(500).json({ message: "Upload error", error: err.message });
  }
};


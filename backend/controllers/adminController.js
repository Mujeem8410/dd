// controllers/adminController.js
const User = require("../models/User");
const Appointment = require("../models/Appointment");

// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); // hide password
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users", error: err.message });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // (Optional) prevent self-delete
    if (req.user.id === id) {
      return res.status(400).json({ message: "You cannot delete yourself" });
    }

    await User.findByIdAndDelete(id);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete user", error: err.message });
  }
};

// (Bonus) GET /api/admin/appointments  -> to power AdminAppointments page later
exports.getAllAppointments = async (req, res) => {
  try {
    const appts = await Appointment.find()
      .populate("patient", "name email profileImage")
      .populate("doctor", "name email profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json(appts);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch appointments", error: err.message });
  }
};

exports.approveDoctor = async (req, res) => {
  try {
    const doctorId = req.params.id;
    const updated = await User.findByIdAndUpdate(
      doctorId,
      { isApproved: true },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Doctor not found" });
    res.status(200).json({ message: "Doctor approved successfully" });
  } catch (err) {
    res.status(500).json({ message: "Approval failed", error: err.message });
  }
};
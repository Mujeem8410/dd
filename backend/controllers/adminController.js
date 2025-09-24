// controllers/adminController.js
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Review = require("../models/Review");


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


// routes/admin.js for the anaytics endpoint



exports.getAnalytics  = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDoctors = await User.countDocuments({ role: "doctor" });
    const totalPatients = await User.countDocuments({ role: "patient" });
    const totalAppointments = await Appointment.countDocuments();
    const totalReviews = await Review.countDocuments();

    const today = new Date().toISOString().slice(0, 10);
    const todaysAppointments = await Appointment.countDocuments({ date: today });
    const pendingAppointments = await Appointment.countDocuments({ status: "pending" });
    const confirmedAppointments = await Appointment.countDocuments({ status: "confirmed" });

    res.json({
      totalUsers,
      totalDoctors,
      totalPatients,
      totalAppointments,
      totalReviews,
      todaysAppointments,
      pendingAppointments,
      confirmedAppointments,
    });
  } catch (err) {
    res.status(500).json({ message: "Analytics fetch failed", error: err.message });
  }
};


//chartRoute 

exports.getUserStats = async (req, res) => {
  try {
    const stats = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch user stats" });
  }
};

// 2. Appointments Count by Status
exports.getAppointmentStats = async (req, res) => {
  try {
    const stats = await Appointment.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch appointment stats" });
  }
};

// 3. Monthly Appointment Count
exports.getMonthlyAppointments = async (req, res) => {
  try {
    const stats = await Appointment.aggregate([
      {
        $group: {
          _id: { $month: { $toDate: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id": 1 } },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch monthly stats" });
  }
}
;

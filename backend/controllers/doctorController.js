// controllers/doctorController.js
const Appointment = require("../models/Appointment");
const User = require("../models/User");

exports.getDoctorAppointments = async (req, res) => {
  try {
    const doctorId = req.user.id; // from token

    const appointments = await Appointment.find({ doctor: doctorId })
      .populate("patient", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(appointments);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch appointments", error: err.message });
  }
};


exports.acceptAppointment = async (req, res) => {
  try {
    const id = req.params.id;

    const updated = await Appointment.findByIdAndUpdate(id, { status: "accepted" }, { new: true });

    res.status(200).json({ message: "Appointment accepted", appointment: updated });
  } catch (err) {
    res.status(500).json({ message: "Error updating status" });
  }
};


exports.rejectAppointment = async (req, res) => {
  try {
    const id = req.params.id;

    const updated = await Appointment.findByIdAndUpdate(id, { status: "rejected" }, { new: true });

    res.status(200).json({ message: "Appointment rejected", appointment: updated });
  } catch (err) {
    res.status(500).json({ message: "Error updating status" });
  }
};

exports.completedAppointment = async (req, res) => {
  try {
    const id = req.params.id;

    const updated = await Appointment.findByIdAndUpdate(id, { status: "completed" }, { new: true });

    res.status(200).json({ message: "Appointment completed", appointment: updated });
  } catch (err) {
    res.status(500).json({ message: "Error updating status" });
  }
};









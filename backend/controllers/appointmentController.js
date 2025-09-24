const Appointment = require("../models/Appointment");
const User = require("../models/User");
const sendAppointmentEmail = require("../utils/sendConfMail");

// POST /api/appointments
exports.createAppointment = async (req, res) => {
  try {
    const { doctorId, date, time } = req.body;
    const patientId = req.user.id; // from verifyToken
    const patient = await User.findById(patientId);
    const doctor = await User.findById(doctorId);

    const newAppointment = new Appointment({
      patient: patientId,
      doctor: doctorId,
      date,
      time,
      status: "pending",
    });

    await newAppointment.save();
    res.status(201).json({ message: "Appointment booked successfully" });
      setTimeout(async () => {
      try {
        await sendAppointmentEmail(
          patient.email,
          patient.name,
          doctor.name,
          date,
          time
        );
      }catch(err){
        console.log("error",err.message);
      }
  },0);
  } catch (err) {
    res.status(500).json({ message: "Failed to book appointment", error: err.message });
  }
};

exports.getDoctors = async (req, res) => {
  try {
    const specialization = req.query.specialization;

    const filter = { role: "doctor" };
    if (specialization) {
      filter.specialization = { $regex: specialization, $options: "i" }; // case-insensitive search
    }

    const doctors = await User.find(filter).select("-password"); // exclude password
    res.status(200).json(doctors);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch doctors", error: err.message });
  }
};


exports.getPatientHistory = async (req, res) => {
  try {
    const patientId = req.params.id;

    const history = await Appointment.find({ patient: patientId })
      .populate("doctor", "name email");

    res.status(200).json(history);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch history", error: err.message });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    console.log("Appointment ID:", id);
    console.log("User ID from token:", userId);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const appt = await Appointment.findOne({
      _id: id,
      patient: userId,
      status: "pending",
    });

    if (!appt) {
      return res
        .status(404)
        .json({ message: "Appointment not found or not cancellable" });
    }

    appt.status = "cancel";
    await appt.save();

    return res
      .status(200)
      .json({ message: "Appointment cancelled", appointment: appt });
  } catch (err) {
    console.error("Cancel error:", err.message);
    return res
      .status(500)
      .json({ message: "Failed to cancel", error: err.message });
  }
};

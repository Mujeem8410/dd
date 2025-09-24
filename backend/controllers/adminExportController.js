// controllers/adminController.js
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const { format } = require("date-fns");
const { stringify } = require("csv-stringify");

exports.ExportUser = async (req, res) => {
  try {
    const users = await User.find().lean();

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=users.csv");

    const csvStream = stringify({ header: true,  columns: [
    'Name',
    'Email',
    'Role',
    'Specialization',
    'CreatedAt'
  ] });
    csvStream.pipe(res);

    users.forEach((u) => {
      csvStream.write({
        Name: u.name,
        Email: u.email,
        Role: u.role,
        Specialization:u.specialization || "N/A",
        CreatedAt: format(new Date(u.createdAt), "yyyy-MM-dd HH:mm")
      });
    });

    csvStream.end();
  } catch (err) {
    res.status(500).json({ message: "Failed to export users", error: err.message });
  }
};

exports.ExportAppointment = async (req, res) => {
  try {
    const apps = await Appointment.find().populate("doctor patient").lean();

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=appointments.csv");

    const csvStream = stringify({ header: true });
    csvStream.pipe(res);

    apps.forEach((a) => {
      csvStream.write({
        Doctor: a.doctor?.name,
        Patient: a.patient?.name,
        Date: a.date,
        Time: a.time,
        Status: a.status
      });
    });

    csvStream.end();
  } catch (err) {
    res.status(500).json({ message: "Failed to export appointments", error: err.message });
  }
};

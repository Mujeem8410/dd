const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { createAppointment, getDoctors, getPatientHistory, cancelAppointment, getAppointmentById } = require("../controllers/appointmentController");
const verifyToken = require("../middlewares/authMiddleware");
const Appointment = require("../models/Appointment");

const createLocalDateTime = (dateStr, timeStr) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hours, minutes] = timeStr.split(":").map(Number);
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
};


router.use(verifyToken);

router.post("/appointments", createAppointment);
router.delete("/appointments/cancel/:id", cancelAppointment);
router.get("/appointment/:id", getAppointmentById);
router.get("/finddoc", getDoctors)
router.get("/:id/history", getPatientHistory);
router.get("/doctor/:doctorId/availability", async (req, res) => {
  try {
    const { doctorId } = req.params;
   

    const doctor = await User.findById(doctorId);

    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    if (doctor.role !== "doctor") return res.status(400).json({ message: "User is not a doctor" });

    

    const upcomingSlots = await generateAvailableSlots(doctor._id, doctor.availability);

    res.json({
      availableSlots: upcomingSlots,
      rawAvailability: doctor.availability
    });

  } catch (err) {
  
    res.status(500).json({ message: "Error fetching availability" });
  }
});


const generateAvailableSlots = async (doctorId, availability) => {
  if (!availability || availability.length === 0) return [];

  const slots = [];
  const now = new Date();

  const startRange = new Date();
  const endRange = new Date();
  endRange.setDate(startRange.getDate() + 30);

  
 const allAppointments = await Appointment.find({
  doctor: doctorId, 
  status: { $ne: "cancel" }, 
  date: {
    $gte: startRange.toISOString().split('T')[0],
    $lte: endRange.toISOString().split('T')[0]
  }
});

  for (let i = 0; i <= 30; i++) {
    const slotDate = new Date(now);
    slotDate.setDate(now.getDate() + i);
    const dayName = slotDate.toLocaleDateString('en-US', { weekday: 'long' });

    const dayAvailability = availability.find(avail => avail.day === dayName);

    if (dayAvailability) {
      const dateStr = slotDate.toISOString().split('T')[0];
      const existingAppointments = allAppointments.filter(a => a.date === dateStr);

      const start = new Date(`${dateStr}T${dayAvailability.startTime}`);
      const end = new Date(`${dateStr}T${dayAvailability.endTime}`);
      const slotDuration = 30 * 60 * 1000;
      let currentTime = start;

      while (currentTime < end) {
        const slotEnd = new Date(currentTime.getTime() + slotDuration);

        if (slotEnd <= end) {
          const isPastOrStarted = currentTime <= now;
          const isSlotBooked = existingAppointments.some(app => {
            const appStart = new Date(`${dateStr}T${app.startTime}`);
            const appEnd = new Date(`${dateStr}T${app.endTime}`);
            return (
              (currentTime >= appStart && currentTime < appEnd) ||
              (slotEnd > appStart && slotEnd <= appEnd)
            );
          });

          if (!isSlotBooked && !isPastOrStarted) {
            slots.push({
              date: dateStr,
              day: dayName,
              startTime: currentTime.toTimeString().slice(0, 5),
              endTime: slotEnd.toTimeString().slice(0, 5),
              display: `${dayName}, ${dateStr} - ${currentTime.toTimeString().slice(0, 5)} to ${slotEnd.toTimeString().slice(0, 5)}`
            });
          }
        }

        currentTime = slotEnd;
      }
    }
  }

  return slots;
};


module.exports = router;

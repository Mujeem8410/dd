const Appointment = require("../models/Appointment");
const User = require("../models/User");

const createLocalDateTime = (dateStr, timeStr) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hours, minutes] = timeStr.split(":").map(Number);
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
};

exports.createAppointment = async (req, res) => {
  try {
    const { 
      doctor, 
      patient, 
      date, 
      time, 
      day, 
      startTime, 
      endTime, 
      notes, 
      appointmentType,
      symptoms 
    } = req.body;

    if (!doctor || !patient || !date || !startTime || !endTime) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const slotStartDateTime = createLocalDateTime(date, startTime);
    const slotEndDateTime = createLocalDateTime(date, endTime);
    const now = new Date();

    if (slotStartDateTime <= now) {
      return res.status(400).json({
        message: "This slot time has already passed. Please choose a future slot."
      });
    }

    if (slotEndDateTime <= slotStartDateTime) {
      return res.status(400).json({
        message: "Invalid slot time. End time must be after start time."
      });
    }

    const doctorDoc = await User.findById(doctor);
    if (!doctorDoc || doctorDoc.role !== "doctor") {
      return res.status(400).json({ message: "Invalid doctor" });
    }

    if (!doctorDoc.isApproved) {
      return res.status(400).json({ message: "Doctor is not approved yet" });
    }

    const patientDoc = await User.findById(patient);
    if (!patientDoc || patientDoc.role !== "patient") {
      return res.status(400).json({ message: "Invalid patient" });
    }

    const overlappingAppointment = await Appointment.findOne({
      doctor,
      date,
      status: { $in: ["pending", "confirmed"] },
      $or: [
        {
          $and: [
            { startTime: { $lte: startTime } },
            { endTime: { $gt: startTime } }
          ]
        },
        {
          $and: [
            { startTime: { $lt: endTime } },
            { endTime: { $gte: endTime } }
          ]
        },
        {
          $and: [
            { startTime: { $gte: startTime } },
            { endTime: { $lte: endTime } }
          ]
        }
      ]
    });

    if (overlappingAppointment) {
      return res.status(409).json({ 
        message: "This time slot is already booked. Please choose another time slot." 
      });
    }
    
    const alreadyBooked = await Appointment.findOne({
      doctor,
      patient,
      status: { $in: ["pending", "confirmed"] }
    });

    if (alreadyBooked) {
      return res.status(409).json({ 
      message: "You already have a pending or confirmed appointment with this doctor" 
      });
    }

    const appointmentData = {
      doctor,
      patient,
      date,
      time: `${startTime} - ${endTime}`,
      day,
      startTime,
      endTime,
      notes,
      status: "pending",
      appointmentType: appointmentType || "clinic",
      appointmentSource: "website"
    };

    if (symptoms) {
      appointmentData.symptoms = symptoms;
    }

    const appointment = await Appointment.create(appointmentData);

    await appointment.populate('doctor', 'name email specialization clinicName clinicAddress city consultationFee');
    await appointment.populate('patient', 'name email');

    res.status(201).json({
      message: "Appointment requested successfully",
      appointment
    });

    // Emit real-time notification to all connected clients
    console.log("📢 Emitting appointment notification");
    global.io.emit('notification', { 
      type: 'info',
      message: `New appointment requested by ${appointment.patient.name} with Dr. ${appointment.doctor.name}`,
      appointmentId: appointment._id,
      doctorId: appointment.doctor._id,
      patientId: appointment.patient._id
    });

  } catch (err) {
    console.error("Appointment creation error:", err);
    res.status(500).json({ message: "Error creating appointment", error: err.message });
  }
};

exports.getDoctors = async (req, res) => {
  try {
    const specialization = req.query.specialization;

    const filter = { role: "doctor", isApproved: true };
    if (specialization) {
      filter.specialization = { $regex: specialization, $options: "i" };
    }

    const doctors = await User.find(filter).select("-password");
    res.status(200).json(doctors);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch doctors", error: err.message });
  }
};

exports.getPatientHistory = async (req, res) => {
  try {
    const patientId = req.params.id;

    const history = await Appointment.find({ patient: patientId })
      .populate("doctor", "name email specialization clinicName consultationFee")
      .sort({ createdAt: -1 });

    res.status(200).json(history);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch history", error: err.message });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const appt = await Appointment.findOne({
      _id: id,
      patient: userId,
      status: "pending",
    });

    if (!appt) {
      return res.status(404).json({ message: "Appointment not found or not cancellable" });
    }

    appt.status = "cancel";
    await appt.save();

    res.status(200).json({ message: "Appointment cancelled", appointment: appt });
  } catch (err) {
    console.error("Cancel error:", err.message);
    res.status(500).json({ message: "Failed to cancel", error: err.message });
  }
};

exports.getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id)
      .populate('doctor', 'name email specialization clinicName clinicAddress city consultationFee')
      .populate('patient', 'name email');

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.status(200).json(appointment);
  } catch (err) {
    console.error("Fetch appointment error:", err.message);
    res.status(500).json({ message: "Failed to fetch appointment", error: err.message });
  }
};

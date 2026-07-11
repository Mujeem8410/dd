
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const {sendAppointmentEmail,sendRejectionEmail,sendPrescriptionEmail} = require("../utils/sendConfMail");

exports.getDoctorAppointments = async (req, res) => {
  try {
    const doctorId = req.user.id; 
  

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

    const updated = await Appointment.findByIdAndUpdate(id, { status: "confirmed" }, { new: true }).populate('patient', 'name email').populate('doctor', 'name email clinicName clinicAddress specialization pincode city phone qualification');
    setTimeout(async () => {
      try {
          await sendAppointmentEmail(
          updated.patient.email,
          updated.patient.name,
          updated.doctor.name,
          updated.doctor.clinicName,
          updated.doctor.clinicAddress,
          updated.doctor.specialization,
          updated.doctor.pincode,
          updated.doctor.city,
          updated.doctor.phone,
          updated.doctor.qualification,
          updated.date,
          `${updated.startTime} - ${updated.endTime}`
        );
      } catch(err) {
        console.log("Email error:", err.message);
      }
    }, 0); 

    // Emit socket notification for real-time update
    console.log("✅ Emitting appointment-confirmed event");
    global.io.emit('notification', {
      type: 'success',
      message: `Appointment confirmed with Dr. ${updated.doctor.name}`,
      appointmentId: updated._id,
      patientId: updated.patient._id
    });
    global.io.emit('appointment-confirmed', {
      appointmentId: updated._id,
      patientId: updated.patient._id,
      doctorId: updated.doctor._id
    });
    global.io.emit('appointment-update', {
      appointmentId: updated._id,
      status: 'confirmed'
    });

    res.status(200).json({ message: "Appointment confirmed", appointment: updated });
  } catch (err) {
    res.status(500).json({ message: "Error updating status" });
  }
};


exports.rejectAppointment = async (req, res) => {
  try {
    const id = req.params.id;

    const updated = await Appointment.findByIdAndUpdate(id, { status: "rejected" }, { new: true }).populate('patient', 'name email').populate('doctor', 'name email clinicAddress clinicName specialization pincode city phone qualification');
    setTimeout(async () => {
      try {
          await sendRejectionEmail(
          updated.patient.email,
          updated.patient.name,
          updated.doctor.name,
          updated.doctor.clinicName,
          updated.doctor.clinicAddress,
          updated.doctor.specialization,
          updated.doctor.pincode,
          updated.doctor.city,
          updated.doctor.phone,
          updated.doctor.qualification,
          updated.date,
          `${updated.startTime} - ${updated.endTime}`
        );
      } catch(err) {
        console.log("Email error:", err.message);
      }
    }, 0);

    // Emit socket notification for real-time update
    console.log("❌ Emitting appointment-rejected event");
    global.io.emit('notification', {
      type: 'error',
      message: `Your appointment request with Dr. ${updated.doctor.name} has been rejected`,
      appointmentId: updated._id,
      patientId: updated.patient._id
    });
    global.io.emit('appointment-rejected', {
      appointmentId: updated._id,
      patientId: updated.patient._id,
      doctorId: updated.doctor._id
    });
    global.io.emit('appointment-update', {
      appointmentId: updated._id,
      status: 'rejected'
    });

    res.status(200).json({ message: "Appointment rejected", appointment: updated });
  } catch (err) {
    res.status(500).json({ message: "Error updating status" });
  }
};

exports.completedAppointment = async (req, res) => {
  try {
    const id = req.params.id;
  
    const { prescription } = req.body; 

    const updateFields = { status: "completed" };
    
    if (prescription) {
        updateFields.prescription = prescription;
    }

    const updated = await Appointment.findByIdAndUpdate(id, updateFields, { new: true })
      .populate('patient', 'name email')
      .populate('doctor', 'name email'); 

    
    if (updated.appointmentType === 'video' && updated.prescription) {
        setTimeout(async () => {
          try {
              await sendPrescriptionEmail(
                updated.patient.email,
                updated.patient.name,
                updated.doctor.name, 
                updated.prescription,
                updated.date,
                `${updated.startTime} - ${updated.endTime}`
            );
          } catch(err) {
            console.log("Prescription Email error:", err.message);
          }
        }, 0); 
    }

    res.status(200).json({ message: "Appointment completed", appointment: updated });
  } catch (err) {
    res.status(500).json({ message: "Error updating status and sending prescription", error: err.message });
  }
};








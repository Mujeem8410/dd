const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  patient: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  doctor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  date: { 
    type: String, 
    required: true 
  },
  time: { 
    type: String, 
    required: true 
  },
  day: { 
    type: String, 
    required: true 
  },
  startTime: { 
    type: String, 
    required: true 
  },
  endTime: { 
    type: String, 
    required: true 
  },
  status: {
    type: String,
    enum: ["pending","rejected", "cancel", "completed","confirmed"],
    default: "pending"
  }, 
  paymentId: { 
    type: String, 
    default: null 
  },
  notes: String,
  appointmentType: {
    type: String,
    enum: ["clinic", "video"],
  },
  appointmentSource: {
    type: String,
    enum: ["website", "app", "clinic", "phone"],
    default: "website"
  },
  roomId: String,
  meetingLink: String,
  clinicVerificationCode: {
    type: String,
    default: () => Math.random().toString(36).substr(2, 6).toUpperCase()
  },
  isVerifiedAtClinic: {
    type: Boolean,
    default: false
  },
  verifiedAt: Date,
  symptoms: String,
  prescription: String
}, { 
  timestamps: true 
});

appointmentSchema.index({ doctor: 1, date: 1, startTime: 1, endTime: 1 });

module.exports = mongoose.model("Appointment", appointmentSchema);
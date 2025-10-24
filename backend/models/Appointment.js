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
  notes: String
}, { 
  timestamps: true 
});

// ✅ Index add karo for faster queries
appointmentSchema.index({ doctor: 1, date: 1, startTime: 1, endTime: 1 });

module.exports = mongoose.model("Appointment", appointmentSchema);
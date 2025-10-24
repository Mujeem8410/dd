const mongoose = require("mongoose");

const doctorScheduleSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  days: [String], 
  startTime: String, 
  endTime: String,
  slotDuration: { type: Number, default: 30 } 
}, { timestamps: true });

module.exports = mongoose.model("DoctorSchedule", doctorScheduleSchema);

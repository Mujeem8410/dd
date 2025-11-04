const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  mobile: String,
  role: {
    type: String,
    enum: ["patient", "doctor", "admin"],
    default: "patient"
  },
  profileImage: {
    type: String,
    default: "https://images.unsplash.com/photo-1544502062-f82887f03d1c?q=80&w=959&auto=format&fit=crop",
  },
  specialization: String,
  
  clinicName: String,
  clinicAddress: String,
  city: String,
  pincode: String,
  phone: String,
  experience: String,
  qualification: String,
  consultationFee: {
    type: Number,
  },
  
  availability: [
    {
      day: { type: String }, 
      startTime: { type: String }, 
      endTime: { type: String },   
    },
  ],

  isApproved: {
    type: Boolean,
    default: function () {
      return this.role === "doctor" ? false : true;
    },
  },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
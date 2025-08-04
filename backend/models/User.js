const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: {
    type: String,
    enum: ["patient", "doctor", "admin"],
    default: "patient"
  },
  profileImage: { type: String, default: "https://images.unsplash.com/photo-1544502062-f82887f03d1c?q=80&w=959&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" }, 
  specialization: String, // doctor only
  isApproved: {
    type: Boolean,
    default: function() {
      return this.role === "doctor" ? false : true;
    }
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);

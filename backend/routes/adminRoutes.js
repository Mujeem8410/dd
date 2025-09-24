// routes/adminRoutes.js
const express = require("express");
const router = express.Router();

const verifyToken = require("../middlewares/authMiddleware");
const adminOnly = require("../middlewares/adminonly");

const {
  getAllUsers,
  deleteUser,
  getAllAppointments,
  approveDoctor,
  getAnalytics,
  getUserStats,
  getAppointmentStats,
  getMonthlyAppointments,  
} = require("../controllers/adminController");

// protect everything with verifyToken + adminOnly
router.use(verifyToken, adminOnly);

// Users
router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser);

// (Bonus) Appointments
router.get("/appointments", getAllAppointments);

router.put("/doctors/approve/:id", approveDoctor)
router.get("/stats",getAnalytics)

router.get("/cfusers", getUserStats);

// GET appointments by status
router.get("/cfappointments", getAppointmentStats);

// GET monthly appointment stats
router.get("/cfmonthly", getMonthlyAppointments);

module.exports = router;

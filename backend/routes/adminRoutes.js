// routes/adminRoutes.js
const express = require("express");
const router = express.Router();

const verifyToken = require("../middlewares/authMiddleware");
const adminOnly = require("../middlewares/adminOnly");

const {
  getAllUsers,
  deleteUser,
  getAllAppointments,
  approveDoctor
} = require("../controllers/adminController");

// protect everything with verifyToken + adminOnly
router.use(verifyToken, adminOnly);

// Users
router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser);

// (Bonus) Appointments
router.get("/appointments", getAllAppointments);

router.put("/doctors/approve/:id", approveDoctor);

module.exports = router;

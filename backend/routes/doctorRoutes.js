const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/authMiddleware");
const {
  getDoctorAppointments,
  acceptAppointment,
  rejectAppointment,
  completedAppointment,
} = require("../controllers/doctorController");

router.use(verifyToken); // Protect all routes below
router.get("/appointments", getDoctorAppointments);
router.put("/appointments/:id/confirmed", acceptAppointment);
router.put("/appointments/:id/reject", rejectAppointment);
router.put("/appointments/:id/completed", completedAppointment);


module.exports = router;

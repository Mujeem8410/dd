const express = require("express");
const router = express.Router();
const { createAppointment,getDoctors ,getPatientHistory,cancelAppointment} = require("../controllers/appointmentController");
const verifyToken = require("../middlewares/authMiddleware");

router.post("/appointments", verifyToken, createAppointment);
router.delete("/appointments/cancel/:id", verifyToken, cancelAppointment);
router.get("/finddoc",verifyToken,getDoctors)
router.get("/:id/history", getPatientHistory);

module.exports = router;

const express = require("express");
const router = express.Router();
const { createAppointment,getDoctors ,getPatientHistory,cancelAppointment} = require("../controllers/appointmentController");
const verifyToken = require("../middlewares/authMiddleware");


router.use(verifyToken);

router.post("/appointments", createAppointment);
router.delete("/appointments/cancel/:id", cancelAppointment);
router.get("/finddoc",getDoctors)
router.get("/:id/history", getPatientHistory);
 
module.exports = router;

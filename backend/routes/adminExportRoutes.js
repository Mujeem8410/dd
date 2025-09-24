const express = require("express");
const router = express.Router();

const verifyToken = require("../middlewares/authMiddleware");
const adminOnly = require("../middlewares/adminonly");
const controller = require("../controllers/adminExportController")

router.use(verifyToken,adminOnly);

router.get('/users', controller.ExportUser);
router.get("/appointments", controller.ExportAppointment);



module.exports = router;
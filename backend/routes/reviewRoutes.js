// routes/reviewRoutes.js
const express = require("express");
const router = express.Router();
const { submitReview, getDoctorReviews,deleteReview,EditReview } = require("../controllers/reviewController");
const verifyToken = require("../middlewares/authMiddleware");

router.use(verifyToken);
router.post("/submit", submitReview); 
router.get("/doctor/:id", getDoctorReviews);
router.delete("/:id", deleteReview);
router.put("/:id", EditReview);


module.exports = router;

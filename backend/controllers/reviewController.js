
// controllers/reviewController.js
const Review = require("../models/Review");

exports.submitReview = async (req, res) => {
  try {
    const { doctor, rating, comment } = req.body;
    const patient = req.user.id;
    if (!doctor || !rating || rating < 1 || rating > 5 || !patient || !comment) {
      return res.status(400).json({ message: "All Fields are required" });
    }

    const alreadyReviewed = await Review.findOne({ doctor, patient });
    if (alreadyReviewed) {
      return res.status(400).json({ message: "Already reviewed!" });
    }

    const review = await Review.create({ doctor, patient, rating, comment });
    res.status(200).json({ message: "Review submitted!", review });
  } catch (err) {
    console.error("Error submitting review:", err);
    res.status(500).json({ message: "Failed to submit review", error: err.message });
  }
};

exports.getDoctorReviews = async (req, res) => {

  try {
    const doctorId = req.params.id;
    const feedbacks = await Review.find({ doctor: doctorId })
      .populate("patient", "name") 
      .sort({ createdAt: -1 }) 
      .limit(3);


    res.status(200).json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch reviews", error: err.message });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const review = await Review.findById(reviewId);
    if (!review) {      
      return res.status(404).json({ message: "Review not found" });
    }

    await Review.findByIdAndDelete(reviewId);
    res.status(200).json({ message: "Review deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete review", error: err.message });
  }
};
// routes/reviewRoutes.js
exports.EditReview = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5 || !comment) {
      return res.status(400).json({ message: "Rating and comment are required" });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    review.rating = rating;
    review.comment = comment;
    await review.save();

    res.status(200).json({ message: "Review updated successfully", review });
  } catch (err) {
    console.error("Error updating review:", err);
    res.status(500).json({ message: "Failed to update review", error: err.message });
  }
};



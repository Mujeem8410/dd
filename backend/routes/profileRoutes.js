const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/authMiddleware");
const upload = require("../middlewares/multer");
const { getProfile, updateProfile, changePassword, updateProfilePic } = require("../controllers/profileController");
router.use(verifyToken); // Protect all routes below
router.get("/me", getProfile);
router.put("/update", updateProfile);
router.put("/change-password", changePassword);
router.put("/upload-profile-pic", upload.single("image"), updateProfilePic);

module.exports = router;

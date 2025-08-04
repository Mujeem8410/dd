const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/authMiddleware");
const upload = require("../middlewares/multer");


const { getProfile, updateProfile, changePassword,updateProfilePic } = require("../controllers/profileController");

router.get("/me", verifyToken, getProfile);
router.put("/update", verifyToken, updateProfile);
router.put("/change-password", verifyToken, changePassword);
router.put("/upload-profile-pic", verifyToken, upload.single("image"), updateProfilePic);

module.exports = router;

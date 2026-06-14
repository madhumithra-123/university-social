const express = require("express");
const router = express.Router();
const { uploadPost, uploadAvatar, uploadClub } = require("../config/cloudinary");
const { protect } = require("../middlewares/auth.middleware");
const User = require("../models/User");

// Upload post image
router.post("/post", protect, uploadPost.single("image"), (req, res) => {
  try {
    res.status(200).json({
      success: true,
      url: req.file.path,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Upload failed" });
  }
});

// Upload avatar
router.post("/avatar", protect, uploadAvatar.single("image"), async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { avatar: req.file.path });
    res.status(200).json({
      success: true,
      url: req.file.path,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Upload failed" });
  }
});

// Upload club image
router.post("/club", protect, uploadClub.single("image"), (req, res) => {
  try {
    res.status(200).json({
      success: true,
      url: req.file.path,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Upload failed" });
  }
});

module.exports = router;
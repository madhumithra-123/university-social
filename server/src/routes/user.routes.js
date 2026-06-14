const express = require("express");
const router = express.Router();
const {
  getUserProfile,
  updateProfile,
  followUser,
  searchUsers,
  getSuggestions,
  savePost,
  getSavedPosts,
} = require("../controllers/user.controller");
const { protect } = require("../middlewares/auth.middleware");

router.use(protect);

router.get("/search", searchUsers);
router.get("/suggestions", getSuggestions);
router.get("/saved", getSavedPosts);
router.put("/profile", updateProfile);
router.put("/save/:postId", savePost);
router.get("/:id", getUserProfile);
router.put("/:id/follow", followUser);

module.exports = router;
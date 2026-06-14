const express = require("express");
const router = express.Router();
const {
  createPost,
  getFeed,
  getPost,
  deletePost,
  likePost,
  addComment,
  deleteComment,
  searchPosts,
} = require("../controllers/post.controller");
const { protect } = require("../middlewares/auth.middleware");

// All post routes are protected
router.use(protect);

router.get("/feed", getFeed);
router.get("/search", searchPosts);
router.post("/", createPost);
router.get("/:id", getPost);
router.delete("/:id", deletePost);
router.put("/:id/like", likePost);
router.post("/:id/comment", addComment);
router.delete("/:id/comment/:commentId", deleteComment);

module.exports = router;
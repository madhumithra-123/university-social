const express = require("express");
const router = express.Router();
const {
  createClub,
  getAllClubs,
  getClub,
  joinClub,
  createClubPost,
  updateClub,
  makeAdmin,
} = require("../controllers/club.controller");
const { protect } = require("../middlewares/auth.middleware");

router.use(protect);

router.get("/", getAllClubs);
router.post("/", createClub);
router.get("/:id", getClub);
router.put("/:id", updateClub);
router.put("/:id/join", joinClub);
router.post("/:id/posts", createClubPost);
router.put("/:id/make-admin/:userId", makeAdmin);

module.exports = router;
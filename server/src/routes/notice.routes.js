const express = require("express");
const router = express.Router();
const {
  createNotice,
  getNotices,
  pinNotice,
  deleteNotice,
} = require("../controllers/notice.controller");
const { protect, restrictTo } = require("../middlewares/auth.middleware");

router.get("/", protect, getNotices);

// Only admins and faculty can post notices
router.post(
  "/",
  protect,
  restrictTo("super_admin", "dept_admin", "faculty"),
  createNotice
);
router.put(
  "/:id/pin",
  protect,
  restrictTo("super_admin", "dept_admin"),
  pinNotice
);
router.delete(
  "/:id",
  protect,
  restrictTo("super_admin", "dept_admin", "faculty"),
  deleteNotice
);

module.exports = router;
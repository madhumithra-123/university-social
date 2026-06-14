const express = require("express");
const router = express.Router();
const { createEvent, getEvents, deleteEvent } = require("../controllers/calendar.controller");
const { protect } = require("../middlewares/auth.middleware");

router.use(protect);
router.get("/", getEvents);
router.post("/", createEvent);
router.delete("/:id", deleteEvent);

module.exports = router;
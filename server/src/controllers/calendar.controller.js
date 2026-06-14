const CalendarEvent = require("../models/CalendarEvent");

const createEvent = async (req, res, next) => {
  try {
    const { title, description, date, color } = req.body;
    if (!title || !date) {
      return res.status(400).json({ success: false, message: "Title and date required" });
    }
    const event = await CalendarEvent.create({
      title, description, date, color,
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, event });
  } catch (error) {
    next(error);
  }
};

const getEvents = async (req, res, next) => {
  try {
    const events = await CalendarEvent.find({
      createdBy: req.user._id,
    }).sort({ date: 1 });
    res.status(200).json({ success: true, events });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    await CalendarEvent.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id,
    });
    res.status(200).json({ success: true, message: "Event deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createEvent, getEvents, deleteEvent };
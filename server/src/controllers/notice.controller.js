const Notice = require("../models/Notice");

// @POST /api/notices
const createNotice = async (req, res, next) => {
  try {
    const { title, body, expiresAt } = req.body;

    if (!title || !body) {
      return res.status(400).json({
        success: false,
        message: "Title and body are required",
      });
    }

    const notice = await Notice.create({
      title,
      body,
      postedBy: req.user._id,
      expiresAt: expiresAt || null,
    });

    await notice.populate("postedBy", "name role branch");

    res.status(201).json({ success: true, notice });
  } catch (error) {
    next(error);
  }
};

// @GET /api/notices
const getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find({
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } },
      ],
    })
      .populate("postedBy", "name role branch")
      .sort({ pinned: -1, createdAt: -1 });

    res.status(200).json({ success: true, notices });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/notices/:id/pin
const pinNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: "Notice not found",
      });
    }

    notice.pinned = !notice.pinned;
    await notice.save();

    res.status(200).json({
      success: true,
      pinned: notice.pinned,
      message: notice.pinned ? "Notice pinned" : "Notice unpinned",
    });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/notices/:id
const deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: "Notice not found",
      });
    }

    await notice.deleteOne();

    res.status(200).json({ success: true, message: "Notice deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createNotice, getNotices, pinNotice, deleteNotice };
const Club = require("../models/Club");
const Post = require("../models/Post");

// @POST /api/clubs
const createClub = async (req, res, next) => {
  try {
    const { name, description, category } = req.body;

    const existing = await Club.findOne({ name });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Club name already exists",
      });
    }

    const club = await Club.create({
      name,
      description,
      category,
      admins: [req.user._id],
      members: [req.user._id],
      // Creator is automatically club head
      admins: [req.user._id],
    });

    res.status(201).json({ success: true, club });
  } catch (error) {
    next(error);
  }
};
// @PUT /api/clubs/:id/make-admin/:userId
const makeAdmin = async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({ success: false, message: "Club not found" });
    }

    const isAdmin = club.admins.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only club heads can promote members",
      });
    }

    const alreadyAdmin = club.admins.some(
      (id) => id.toString() === req.params.userId
    );

    if (alreadyAdmin) {
      club.admins = club.admins.filter(
        (id) => id.toString() !== req.params.userId
      );
    } else {
      if (!club.members.some((id) => id.toString() === req.params.userId)) {
        return res.status(400).json({
          success: false,
          message: "User must be a member first",
        });
      }
      club.admins.push(req.params.userId);
    }

    await club.save();

    res.status(200).json({
      success: true,
      isAdmin: !alreadyAdmin,
      message: alreadyAdmin ? "Admin removed" : "Made club head",
    });
  } catch (error) {
    next(error);
  }
};
// @GET /api/clubs
const getAllClubs = async (req, res, next) => {
  try {
    const clubs = await Club.find()
      .populate("admins", "name avatar")
      .populate("members", "name avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, clubs });
  } catch (error) {
    next(error);
  }
};

// @GET /api/clubs/:id
const getClub = async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id)
      .populate("admins", "name avatar branch year")
      .populate("members", "name avatar branch year");

    if (!club) {
      return res.status(404).json({
        success: false,
        message: "Club not found",
      });
    }

    // Get club posts
    const posts = await Post.find({ _id: { $in: club.posts } })
      .populate("author", "name avatar branch year")
      .populate("comments.user", "name avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, club, posts });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/clubs/:id/join
const joinClub = async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        success: false,
        message: "Club not found",
      });
    }

    const isMember = club.members.includes(req.user._id);

    if (isMember) {
      club.members = club.members.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
    } else {
      club.members.push(req.user._id);
    }

    await club.save();

    res.status(200).json({
      success: true,
      joined: !isMember,
      message: isMember ? "Left club" : "Joined club",
      memberCount: club.members.length,
    });
  } catch (error) {
    next(error);
  }
};

// @POST /api/clubs/:id/posts
const createClubPost = async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        success: false,
        message: "Club not found",
      });
    }

    // Only club admins (club heads) can post
const isAdmin = club.admins.some(
  (id) => id.toString() === req.user._id.toString()
);
if (!isAdmin) {
  return res.status(403).json({
    success: false,
    message: "Only club heads can post in this club",
  });
}

    const post = await Post.create({
      author: req.user._id,
      content: req.body.content,
      media: req.body.media || [],
      postType: "general",
    });

    club.posts.push(post._id);
    await club.save();

    await post.populate("author", "name avatar branch year");

    res.status(201).json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/clubs/:id
const updateClub = async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        success: false,
        message: "Club not found",
      });
    }

    // Only admins can update
    if (!club.admins.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Only admins can update club",
      });
    }

    const updated = await Club.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true }
    );

    res.status(200).json({ success: true, club: updated });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  createClub,
  getAllClubs,
  getClub,
  joinClub,
  createClubPost,
  updateClub,
  makeAdmin,
};


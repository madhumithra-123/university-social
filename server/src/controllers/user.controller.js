const User = require("../models/User");
const Post = require("../models/Post");

// @GET /api/users/:id
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password -refreshToken")
      .populate("following", "name avatar branch year")
      .populate("followers", "name avatar branch year");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get user's posts
    const posts = await Post.find({ author: req.params.id })
      .populate("author", "name avatar branch year")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      user,
      posts,
      postCount: posts.length,
      followerCount: user.followers.length,
      followingCount: user.following.length,
    });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, branch, year, rollNumber, avatar } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, branch, year, rollNumber, avatar },
      { new: true, runValidators: true }
    ).select("-password -refreshToken");

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/users/:id/follow
const followUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself",
      });
    }

    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!userToFollow) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyFollowing = currentUser.following.includes(req.params.id);

    if (alreadyFollowing) {
      currentUser.following = currentUser.following.filter(
        (id) => id.toString() !== req.params.id
      );
      userToFollow.followers = userToFollow.followers.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
    } else {
      currentUser.following.push(req.params.id);
      userToFollow.followers.push(req.user._id);

      // Send real-time notification
      const io = req.app.get("io");
      const onlineUsers = req.app.get("onlineUsers");
      const targetSocketId = onlineUsers.get(req.params.id);

      if (targetSocketId) {
        io.to(targetSocketId).emit("notification", {
          type: "follow",
          message: `${req.user.name} started following you`,
          userId: req.user._id,
        });
      }
    }

    await currentUser.save();
    await userToFollow.save();

    res.status(200).json({
      success: true,
      following: !alreadyFollowing,
      message: alreadyFollowing ? "Unfollowed" : "Followed",
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/users/search?q=srini
const searchUsers = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: "i" } },
        { branch: { $regex: q, $options: "i" } },
        { rollNumber: { $regex: q, $options: "i" } },
      ],
    })
      .select("name avatar branch year role")
      .limit(10);

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/users/suggestions
const getSuggestions = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user._id);

    // Suggest users not already followed, same branch first
    const suggestions = await User.find({
      _id: {
        $nin: [...currentUser.following, req.user._id],
      },
      branch: currentUser.branch,
    })
      .select("name avatar branch year role")
      .limit(5);

    res.status(200).json({
      success: true,
      suggestions,
    });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/users/save/:postId
const savePost = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const alreadySaved = user.savedPosts.includes(req.params.postId);

    if (alreadySaved) {
      user.savedPosts = user.savedPosts.filter(
        (id) => id.toString() !== req.params.postId
      );
    } else {
      user.savedPosts.push(req.params.postId);
    }

    await user.save();

    res.status(200).json({
      success: true,
      saved: !alreadySaved,
      message: alreadySaved ? "Post unsaved" : "Post saved",
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/users/saved
const getSavedPosts = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "savedPosts",
      populate: { path: "author", select: "name avatar branch year" },
    });

    res.status(200).json({
      success: true,
      savedPosts: user.savedPosts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateProfile,
  followUser,
  searchUsers,
  getSuggestions,
  savePost,
  getSavedPosts,
};
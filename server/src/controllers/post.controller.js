const Post = require("../models/Post");
const User = require("../models/User");

// @POST /api/posts
const createPost = async (req, res, next) => {
  try {
    const { content, postType } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Content is required",
      });
    }

    const post = await Post.create({
  author: req.user._id,
  content,
  postType: postType || "general",
  media: req.body.media || [],
});

    await post.populate("author", "name avatar branch year role");

    res.status(201).json({
      success: true,
      post,
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/posts/feed
const getFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(req.user._id);
    const following = currentUser.following;

    // Get posts from people user follows + own posts
    const posts = await Post.find({
      author: { $in: [...following, req.user._id] },
    })
      .populate("author", "name avatar branch year role")
      .populate("comments.user", "name avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Feed scoring algorithm
    const scoredPosts = posts.map((post) => {
      const ageInHours =
        (Date.now() - new Date(post.createdAt)) / (1000 * 60 * 60);
      const recencyScore = Math.max(0, 10 - ageInHours * 0.5);
      const isFollowed = following.some(
        (id) => id.toString() === post.author._id.toString()
      );

      const score =
        post.likes.length * 2 +
        post.comments.length * 3 +
        recencyScore +
        (isFollowed ? 1.5 : 0);

      return { ...post.toObject(), score };
    });

    // Sort by score
    scoredPosts.sort((a, b) => b.score - a.score);

    const total = await Post.countDocuments({
      author: { $in: [...following, req.user._id] },
    });

    res.status(200).json({
      success: true,
      posts: scoredPosts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/posts/:id
const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "name avatar branch year role")
      .populate("comments.user", "name avatar");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    res.status(200).json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/posts/:id
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Only author or admin can delete
    if (
      post.author.toString() !== req.user._id.toString() &&
      req.user.role !== "super_admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this post",
      });
    }

    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: "Post deleted",
    });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/posts/:id/like
const likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate("author");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const alreadyLiked = post.likes.includes(req.user._id);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
    } else {
      post.likes.push(req.user._id);

      // Send real-time notification to post author
      if (post.author._id.toString() !== req.user._id.toString()) {
        const io = req.app.get("io");
        const onlineUsers = req.app.get("onlineUsers");
        const authorSocketId = onlineUsers.get(post.author._id.toString());

        if (authorSocketId) {
          io.to(authorSocketId).emit("notification", {
            type: "like",
            message: `${req.user.name} liked your post`,
            postId: post._id,
          });
        }
      }
    }

    await post.save();

    res.status(200).json({
      success: true,
      liked: !alreadyLiked,
      likesCount: post.likes.length,
    });
  } catch (error) {
    next(error);
  }
};

// @POST /api/posts/:id/comment
const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required",
      });
    }

    const post = await Post.findById(req.params.id).populate("author");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    post.comments.push({
      user: req.user._id,
      text,
    });

    await post.save();
    await post.populate("comments.user", "name avatar");

    const newComment = post.comments[post.comments.length - 1];

    // Send real-time notification to post author
    if (post.author._id.toString() !== req.user._id.toString()) {
      const io = req.app.get("io");
      const onlineUsers = req.app.get("onlineUsers");
      const authorSocketId = onlineUsers.get(post.author._id.toString());

      if (authorSocketId) {
        io.to(authorSocketId).emit("notification", {
          type: "comment",
          message: `${req.user.name} commented on your post`,
          postId: post._id,
        });
      }
    }

    res.status(201).json({
      success: true,
      comment: newComment,
    });
  } catch (error) {
    next(error);
  }
};
// @DELETE /api/posts/:id/comment/:commentId
const deleteComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const comment = post.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    // Only comment owner or admin can delete
    if (
      comment.user.toString() !== req.user._id.toString() &&
      req.user.role !== "super_admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    comment.deleteOne();
    await post.save();

    res.status(200).json({
      success: true,
      message: "Comment deleted",
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/posts/search?q=placement
const searchPosts = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const posts = await Post.find({
      $text: { $search: q },
    })
      .populate("author", "name avatar branch year")
      .sort({ score: { $meta: "textScore" } })
      .limit(20);

    res.status(200).json({
      success: true,
      posts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPost,
  getFeed,
  getPost,
  deletePost,
  likePost,
  addComment,
  deleteComment,
  searchPosts,
};
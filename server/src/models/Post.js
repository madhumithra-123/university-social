const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: [true, "Post content is required"],
      maxlength: 2000,
    },
    media: [
      {
        type: String, // Cloudinary URLs
      },
    ],
    hashtags: [
      {
        type: String,
        lowercase: true,
      },
    ],
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    comments: [commentSchema],
    postType: {
      type: String,
      enum: ["general", "notice", "event", "resource"],
      default: "general",
    },
    // For feed scoring algorithm
    score: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Auto-extract hashtags from content
postSchema.pre("save", function (next) {
  const hashtagRegex = /#(\w+)/g;
  const matches = this.content.match(hashtagRegex);
  if (matches) {
    this.hashtags = matches.map((tag) => tag.slice(1).toLowerCase());
  }
  
});

// Index for faster search
postSchema.index({ content: "text" });
postSchema.index({ hashtags: 1 });
postSchema.index({ author: 1, createdAt: -1 });

module.exports = mongoose.model("Post", postSchema);
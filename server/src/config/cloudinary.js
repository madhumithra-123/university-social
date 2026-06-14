const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage for posts
const postStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "university-social/posts",
    allowed_formats: ["jpg", "jpeg", "png", "gif"],
  },
});

// Storage for avatars
const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "university-social/avatars",
    allowed_formats: ["jpg", "jpeg", "png"],
    transformation: [{ width: 400, height: 400, crop: "fill" }],
  },
});

// Storage for clubs
const clubStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "university-social/clubs",
    allowed_formats: ["jpg", "jpeg", "png"],
  },
});

const uploadPost = multer({ storage: postStorage });
const uploadAvatar = multer({ storage: avatarStorage });
const uploadClub = multer({ storage: clubStorage });

module.exports = { cloudinary, uploadPost, uploadAvatar, uploadClub };
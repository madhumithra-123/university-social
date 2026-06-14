import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getFeed, createPost, likePost, addComment } from "../features/posts/postSlice";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/axios";
import Calendar from "../components/shared/Calendar";

const Feed = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { posts, loading, hasMore, currentPage } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);

  const [content, setContent] = useState("");
  const [commentText, setCommentText] = useState({});
  const [showComments, setShowComments] = useState({});
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    dispatch(getFeed(1));
  }, [dispatch]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handlePost = async () => {
    if (!content.trim() && !image) return toast.error("Write something or add an image!");

    let mediaUrl = null;

    if (image) {
      setUploading(true);
      const formData = new FormData();
      formData.append("image", image);
      try {
        const res = await api.post("/upload/post", formData);
        mediaUrl = res.data.url;
      } catch {
        toast.error("Image upload failed");
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    const result = await dispatch(
      createPost({ content, media: mediaUrl ? [mediaUrl] : [] })
    );
    if (result.meta.requestStatus === "fulfilled") {
      setContent("");
      setImage(null);
      setImagePreview(null);
      toast.success("Posted!");
    }
  };

  const handleLike = (postId) => {
    dispatch(likePost(postId));
  };

  const handleComment = async (postId) => {
    const text = commentText[postId];
    if (!text?.trim()) return;
    const result = await dispatch(addComment({ postId, text }));
    if (result.meta.requestStatus === "fulfilled") {
      setCommentText({ ...commentText, [postId]: "" });
    }
  };

  const handleLoadMore = () => {
    dispatch(getFeed(currentPage + 1));
  };

  const handleDeletePost = async (postId) => {
    try {
      await api.delete(`/posts/${postId}`);
      dispatch(getFeed(1));
      toast.success("Post deleted!");
    } catch {
      toast.error("Failed to delete post");
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    try {
      await api.delete(`/posts/${postId}/comment/${commentId}`);
      dispatch(getFeed(1));
      toast.success("Comment deleted!");
    } catch {
      toast.error("Failed to delete comment");
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* Left — Feed */}
      <div style={styles.feed}>

        {/* Create Post */}
        <div style={styles.card}>
          <textarea
            style={styles.textarea}
            placeholder={`What's on your mind, ${user?.name?.split(" ")[0]}?`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
          />
          {imagePreview && (
            <div style={{ position: "relative", marginTop: "8px" }}>
              <img
                src={imagePreview}
                alt="preview"
                style={{
                  width: "100%",
                  borderRadius: "8px",
                  maxHeight: "300px",
                  objectFit: "cover",
                }}
              />
              <button
                onClick={() => { setImage(null); setImagePreview(null); }}
                style={{
                  position: "absolute", top: "8px", right: "8px",
                  background: "rgba(0,0,0,0.5)", color: "#fff",
                  border: "none", borderRadius: "50%",
                  width: "28px", height: "28px",
                  cursor: "pointer", fontSize: "16px",
                }}
              >
                ×
              </button>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "8px" }}>
            <label style={{ cursor: "pointer", color: "#1877f2", fontWeight: "600", fontSize: "14px" }}>
              📷 Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: "none" }}
              />
            </label>
            <button style={styles.btn} onClick={handlePost} disabled={uploading}>
              {uploading ? "Uploading..." : "Post"}
            </button>
          </div>
        </div>

        {/* Posts */}
        {loading && posts.length === 0 ? (
          <div style={styles.card}>Loading feed...</div>
        ) : posts.length === 0 ? (
          <div style={styles.card}>
            No posts yet. Follow some people or create a post!
          </div>
        ) : (
          posts.map((post) => (
            <div key={post._id} style={styles.card}>
              {/* Author Info */}
              <div style={styles.authorRow}>
                <div style={styles.avatar}>
                  {post.author?.avatar ? (
                    <img
                      src={post.author.avatar}
                      alt="avatar"
                      style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover" }}
                    />
                  ) : (
                    post.author?.name?.charAt(0).toUpperCase()
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{ ...styles.authorName, cursor: "pointer", color: "#1877f2" }}
                    onClick={() => navigate(`/profile/${post.author?._id}`)}
                  >
                    {post.author?.name}
                  </div>
                  <div style={styles.authorMeta}>
                    {post.author?.branch} • Year {post.author?.year}
                  </div>
                </div>
                {post.author?._id === user?._id && (
                  <button
                    style={styles.deleteBtn}
                    onClick={() => handleDeletePost(post._id)}
                  >
                    🗑️
                  </button>
                )}
              </div>

              {/* Content */}
              <p style={styles.content}>{post.content}</p>

              {/* Post Image */}
              {post.media?.length > 0 && (
                <img
                  src={post.media[0]}
                  alt="post"
                  style={{
                    width: "100%",
                    borderRadius: "8px",
                    marginBottom: "12px",
                    maxHeight: "400px",
                    objectFit: "cover",
                  }}
                />
              )}

              {/* Hashtags */}
              {post.hashtags?.length > 0 && (
                <div style={styles.hashtags}>
                  {post.hashtags.map((tag) => (
                    <span key={tag} style={styles.tag}>
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div style={styles.actions}>
                <button
                  style={styles.actionBtn}
                  onClick={() => handleLike(post._id)}
                >
                  👍 {post.likes?.length || 0} Likes
                </button>
                <button
                  style={styles.actionBtn}
                  onClick={() =>
                    setShowComments({
                      ...showComments,
                      [post._id]: !showComments[post._id],
                    })
                  }
                >
                  💬 {post.comments?.length || 0} Comments
                </button>
              </div>

              {/* Comments Section */}
              {showComments[post._id] && (
                <div style={styles.commentsSection}>
                  {post.comments?.map((comment) => (
                    <div
                      key={comment._id}
                      style={{
                        ...styles.comment,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>
                        <strong>{comment.user?.name}: </strong>
                        {comment.text}
                      </span>
                      {comment.user?._id === user?._id && (
                        <button
                          style={styles.deleteBtn}
                          onClick={() => handleDeleteComment(post._id, comment._id)}
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))}
                  <div style={styles.commentInput}>
                    <input
                      style={styles.input}
                      placeholder="Write a comment..."
                      value={commentText[post._id] || ""}
                      onChange={(e) =>
                        setCommentText({
                          ...commentText,
                          [post._id]: e.target.value,
                        })
                      }
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleComment(post._id)
                      }
                    />
                    <button
                      style={styles.btn}
                      onClick={() => handleComment(post._id)}
                    >
                      Send
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}

        {/* Load More */}
        {hasMore && (
          <button style={styles.loadMore} onClick={handleLoadMore}>
            {loading ? "Loading..." : "Load More"}
          </button>
        )}
      </div>

      {/* Right — Sidebar */}
      <div style={styles.sidebar}>

        {/* User Info Card */}
        <div style={styles.card}>
          <div style={styles.avatar}>
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt="avatar"
                style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              user?.name?.charAt(0).toUpperCase()
            )}
          </div>
          <div style={{ marginTop: "12px" }}>
            <div
              style={{ ...styles.authorName, cursor: "pointer", color: "#1877f2" }}
              onClick={() => navigate(`/profile/${user?._id}`)}
            >
              {user?.name}
            </div>
            <div style={styles.authorMeta}>{user?.branch} • Year {user?.year}</div>
            <div style={styles.authorMeta}>{user?.email}</div>
          </div>
        </div>

        {/* Calendar below user card */}
        <Calendar />

      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    display: "flex",
    gap: "24px",
    alignItems: "flex-start",
  },
  feed: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  sidebar: {
    width: "280px",
    position: "sticky",
    top: "80px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "16px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  textarea: {
    width: "100%",
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "12px",
    fontSize: "15px",
    resize: "none",
    outline: "none",
    fontFamily: "inherit",
  },
  btn: {
    background: "#1877f2",
    color: "#fff",
    border: "none",
    padding: "8px 20px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
  authorRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "12px",
  },
  avatar: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    background: "#1877f2",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "18px",
    overflow: "hidden",
    flexShrink: 0,
  },
  authorName: {
    fontWeight: "600",
    fontSize: "15px",
  },
  authorMeta: {
    color: "#65676b",
    fontSize: "13px",
  },
  content: {
    fontSize: "15px",
    lineHeight: "1.5",
    marginBottom: "12px",
  },
  hashtags: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginBottom: "12px",
  },
  tag: {
    background: "#e7f3ff",
    color: "#1877f2",
    padding: "2px 10px",
    borderRadius: "20px",
    fontSize: "13px",
  },
  actions: {
    display: "flex",
    gap: "12px",
    borderTop: "1px solid #f0f2f5",
    paddingTop: "12px",
  },
  actionBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#65676b",
    fontWeight: "600",
    fontSize: "14px",
    padding: "4px 8px",
    borderRadius: "6px",
  },
  commentsSection: {
    marginTop: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  comment: {
    background: "#f0f2f5",
    padding: "8px 12px",
    borderRadius: "8px",
    fontSize: "14px",
  },
  commentInput: {
    display: "flex",
    gap: "8px",
    marginTop: "8px",
  },
  input: {
    flex: 1,
    padding: "8px 12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    outline: "none",
  },
  loadMore: {
    width: "100%",
    padding: "12px",
    background: "#fff",
    border: "1px solid #ddd",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    color: "#1877f2",
  },
  deleteBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
    padding: "4px",
    color: "#65676b",
    borderRadius: "4px",
  },
};

export default Feed;
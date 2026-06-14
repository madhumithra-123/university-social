import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../utils/axios";
import toast from "react-hot-toast";

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useSelector((state) => state.auth);

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/users/${id}`);
      setProfile(res.data.user);
      setPosts(res.data.posts);
      setFollowing(
        res.data.user.followers.some(
          (f) => f._id === currentUser._id || f === currentUser._id
        )
      );
    } catch (error) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      const res = await api.put(`/users/${id}/follow`);
      setFollowing(res.data.following);
      setProfile((prev) => ({
        ...prev,
        followers: res.data.following
          ? [...prev.followers, currentUser._id]
          : prev.followers.filter((f) => f !== currentUser._id),
      }));
      toast.success(res.data.message);
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  if (loading) return <div style={styles.loading}>Loading profile...</div>;
  if (!profile) return <div style={styles.loading}>User not found</div>;

  const isOwnProfile = currentUser._id === id;

  return (
    <div style={styles.wrapper}>
      {/* Profile Card */}
      <div style={styles.profileCard}>
        <div style={styles.avatarLarge}>
          {profile.name?.charAt(0).toUpperCase()}
        </div>
        <div style={styles.profileInfo}>
          <h2 style={styles.name}>{profile.name}</h2>
          <p style={styles.meta}>
            {profile.branch} • Year {profile.year}
          </p>
          <p style={styles.meta}>{profile.email}</p>
          {profile.bio && <p style={styles.bio}>{profile.bio}</p>}

          <div style={styles.stats}>
            <div style={styles.stat}>
              <span style={styles.statNum}>{posts.length}</span>
              <span style={styles.statLabel}>Posts</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statNum}>{profile.followers?.length}</span>
              <span style={styles.statLabel}>Followers</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statNum}>{profile.following?.length}</span>
              <span style={styles.statLabel}>Following</span>
            </div>
          </div>

          {!isOwnProfile && (
            <button
              style={{
                ...styles.followBtn,
                background: following ? "#fff" : "#1877f2",
                color: following ? "#1877f2" : "#fff",
                border: following ? "1px solid #1877f2" : "none",
              }}
              onClick={handleFollow}
            >
              {following ? "Unfollow" : "Follow"}
            </button>
          )}
        </div>
      </div>

      {/* Posts */}
      <div style={styles.postsSection}>
        <h3 style={styles.postsTitle}>Posts</h3>
        {posts.length === 0 ? (
          <div style={styles.card}>No posts yet.</div>
        ) : (
          posts.map((post) => (
            <div key={post._id} style={styles.card}>
              <p style={styles.postContent}>{post.content}</p>
              {post.hashtags?.length > 0 && (
                <div style={styles.hashtags}>
                  {post.hashtags.map((tag) => (
                    <span key={tag} style={styles.tag}>
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <div style={styles.postMeta}>
                👍 {post.likes?.length || 0} Likes • 💬{" "}
                {post.comments?.length || 0} Comments
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    maxWidth: "700px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  loading: {
    textAlign: "center",
    padding: "40px",
    color: "#65676b",
  },
  profileCard: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    display: "flex",
    gap: "24px",
    alignItems: "flex-start",
  },
  avatarLarge: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    background: "#1877f2",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "32px",
    fontWeight: "700",
    flexShrink: 0,
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: "22px",
    fontWeight: "700",
    marginBottom: "4px",
  },
  meta: {
    color: "#65676b",
    fontSize: "14px",
    marginBottom: "4px",
  },
  bio: {
    fontSize: "15px",
    margin: "8px 0",
  },
  stats: {
    display: "flex",
    gap: "24px",
    margin: "16px 0",
  },
  stat: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  statNum: {
    fontWeight: "700",
    fontSize: "18px",
  },
  statLabel: {
    color: "#65676b",
    fontSize: "13px",
  },
  followBtn: {
    padding: "8px 24px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "15px",
  },
  postsSection: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  postsTitle: {
    fontSize: "18px",
    fontWeight: "700",
  },
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "16px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  postContent: {
    fontSize: "15px",
    lineHeight: "1.5",
    marginBottom: "8px",
  },
  hashtags: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginBottom: "8px",
  },
  tag: {
    background: "#e7f3ff",
    color: "#1877f2",
    padding: "2px 10px",
    borderRadius: "20px",
    fontSize: "13px",
  },
  postMeta: {
    color: "#65676b",
    fontSize: "13px",
    borderTop: "1px solid #f0f2f5",
    paddingTop: "8px",
  },
};

export default Profile;
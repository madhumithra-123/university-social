import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../utils/axios";
import toast from "react-hot-toast";

const ClubDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [club, setClub] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    fetchClub();
  }, [id]);

  const fetchClub = async () => {
    try {
      const res = await api.get(`/clubs/${id}`);
      setClub(res.data.club);
      setPosts(res.data.posts);
    } catch {
      toast.error("Failed to load club");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    try {
      const res = await api.put(`/clubs/${id}/join`);
      setClub((prev) => ({
        ...prev,
        members: res.data.joined
          ? [...prev.members, { _id: user._id, name: user.name }]
          : prev.members.filter((m) => m._id !== user._id),
      }));
      toast.success(res.data.message);
    } catch {
      toast.error("Failed");
    }
  };

  const handlePost = async () => {
    if (!content.trim()) return toast.error("Write something!");
    setPosting(true);
    try {
      const res = await api.post(`/clubs/${id}/posts`, { content });
      setPosts([res.data.post, ...posts]);
      setContent("");
      toast.success("Posted!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post");
    } finally {
      setPosting(false);
    }
  };

  const handleMakeAdmin = async (memberId) => {
    try {
      const res = await api.put(`/clubs/${id}/make-admin/${memberId}`);
      toast.success(res.data.message);
      fetchClub();
    } catch {
      toast.error("Failed");
    }
  };

  if (loading) return <div style={{ textAlign: "center", padding: "40px" }}>Loading...</div>;
  if (!club) return <div style={{ textAlign: "center", padding: "40px" }}>Club not found</div>;

  const isMember = club.members.some((m) => m._id === user._id);
  const isAdmin = club.admins.some((a) => a._id === user._id);

  return (
    <div style={styles.wrapper}>
      {/* Club Header */}
      <div style={styles.card}>
        <div style={styles.headerRow}>
          <div style={styles.avatar}>
            {club.name.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={styles.clubName}>{club.name}</h2>
            <span style={styles.badge}>{club.category}</span>
            <p style={styles.desc}>{club.description}</p>
            <div style={styles.stats}>
              <span>👥 {club.members.length} members</span>
              {isAdmin && <span style={styles.adminBadge}>⭐ Club Head</span>}
            </div>
          </div>
          <button
            style={{
              ...styles.joinBtn,
              background: isMember ? "#fff" : "#1877f2",
              color: isMember ? "#1877f2" : "#fff",
              border: isMember ? "1px solid #1877f2" : "none",
            }}
            onClick={handleJoin}
          >
            {isMember ? "Leave" : "Join"}
          </button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Post Box — club heads only */}
        {isAdmin && (
          <div style={styles.card}>
            <div style={styles.headOnlyBadge}>
              ⭐ Club Head Post
            </div>
            <textarea
              style={styles.textarea}
              placeholder={`Post an announcement in ${club.name}...`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
              <button style={styles.btn} onClick={handlePost} disabled={posting}>
                {posting ? "Posting..." : "Post"}
              </button>
            </div>
          </div>
        )}

        {/* Members only — can't post message */}
        {isMember && !isAdmin && (
          <div style={styles.memberNotice}>
            👋 You're a member! Only club heads can post announcements.
          </div>
        )}

        <div style={styles.twoCol}>
          {/* Left — Posts */}
          <div style={styles.postsCol}>
            <h3 style={styles.sectionTitle}>📝 Posts</h3>
            {posts.length === 0 ? (
              <div style={styles.card}>No posts yet in this club.</div>
            ) : (
              posts.map((post) => (
                <div key={post._id} style={styles.card}>
                  <div style={styles.authorRow}>
                    <div style={styles.authorAvatar}>
                      {post.author?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={styles.authorName}
                        onClick={() => navigate(`/profile/${post.author?._id}`)}
                      >
                        {post.author?.name}
                      </div>
                      <div style={styles.authorMeta}>
                        {post.author?.branch} • Year {post.author?.year}
                      </div>
                    </div>
                    {/* Head badge on post */}
                    {club.admins.some((a) => a._id === post.author?._id) && (
                      <span style={styles.headPostBadge}>⭐ Head</span>
                    )}
                  </div>
                  <p style={styles.postContent}>{post.content}</p>
                  {post.media?.length > 0 && (
                    <img
                      src={post.media[0]}
                      alt="post"
                      style={{ width: "100%", borderRadius: "8px", maxHeight: "400px", objectFit: "cover" }}
                    />
                  )}
                  <div style={styles.postMeta}>
                    👍 {post.likes?.length || 0} • 💬 {post.comments?.length || 0}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right — Members */}
          <div style={styles.membersCol}>
            <h3 style={styles.sectionTitle}>👥 Members ({club.members.length})</h3>
            <div style={styles.card}>
              {club.members.map((member) => {
                const memberIsAdmin = club.admins.some(
                  (a) => a._id === member._id || a === member._id
                );
                return (
                  <div key={member._id} style={styles.memberRow}>
                    <div style={styles.memberAvatar}>
                      {member.name?.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={styles.memberName}>{member.name}</div>
                      <div style={styles.memberMeta}>
                        {member.branch} • Year {member.year}
                      </div>
                    </div>
                    {memberIsAdmin && (
                      <span style={styles.adminBadge}>⭐ Head</span>
                    )}
                    {isAdmin && member._id !== user._id && (
                      <button
                        style={styles.makeAdminBtn}
                        onClick={() => handleMakeAdmin(member._id)}
                      >
                        {memberIsAdmin ? "Remove" : "Make Head"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  wrapper: { maxWidth: "900px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "16px" },
  card: { background: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" },
  headerRow: { display: "flex", gap: "16px", alignItems: "flex-start" },
  avatar: { width: "72px", height: "72px", borderRadius: "50%", background: "#1877f2", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", fontWeight: "700", flexShrink: 0 },
  clubName: { fontSize: "22px", fontWeight: "700", marginBottom: "4px" },
  badge: { background: "#e7f3ff", color: "#1877f2", padding: "2px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", textTransform: "capitalize" },
  desc: { color: "#65676b", fontSize: "14px", margin: "8px 0" },
  stats: { display: "flex", gap: "16px", fontSize: "14px", color: "#65676b", alignItems: "center" },
  adminBadge: { background: "#fff3cd", color: "#856404", padding: "2px 8px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  joinBtn: { padding: "8px 20px", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "14px", flexShrink: 0 },
  content: { display: "flex", flexDirection: "column", gap: "16px" },
  headOnlyBadge: { background: "#fff3cd", color: "#856404", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", display: "inline-block", marginBottom: "10px" },
  textarea: { width: "100%", border: "1px solid #ddd", borderRadius: "8px", padding: "12px", fontSize: "15px", resize: "none", outline: "none", fontFamily: "inherit" },
  btn: { background: "#1877f2", color: "#fff", border: "none", padding: "8px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  memberNotice: { background: "#e7f3ff", color: "#1877f2", padding: "12px 16px", borderRadius: "8px", fontSize: "14px" },
  twoCol: { display: "flex", gap: "16px", alignItems: "flex-start" },
  postsCol: { flex: 1, display: "flex", flexDirection: "column", gap: "12px" },
  membersCol: { width: "260px", display: "flex", flexDirection: "column", gap: "8px", position: "sticky", top: "80px" },
  sectionTitle: { fontSize: "16px", fontWeight: "700" },
  authorRow: { display: "flex", gap: "12px", alignItems: "center", marginBottom: "12px" },
  authorAvatar: { width: "40px", height: "40px", borderRadius: "50%", background: "#1877f2", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px", flexShrink: 0 },
  authorName: { fontWeight: "600", fontSize: "15px", cursor: "pointer", color: "#1877f2" },
  authorMeta: { color: "#65676b", fontSize: "13px" },
  headPostBadge: { background: "#fff3cd", color: "#856404", padding: "2px 8px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", flexShrink: 0 },
  postContent: { fontSize: "15px", lineHeight: "1.5", marginBottom: "8px" },
  postMeta: { color: "#65676b", fontSize: "13px", borderTop: "1px solid #f0f2f5", paddingTop: "8px", marginTop: "8px" },
  memberRow: { display: "flex", alignItems: "center", gap: "10px", padding: "8px 0", borderBottom: "1px solid #f0f2f5" },
  memberAvatar: { width: "36px", height: "36px", borderRadius: "50%", background: "#1877f2", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "14px", flexShrink: 0 },
  memberName: { fontWeight: "600", fontSize: "14px" },
  memberMeta: { color: "#65676b", fontSize: "12px" },
  makeAdminBtn: { background: "#e7f3ff", color: "#1877f2", border: "none", padding: "4px 8px", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "600", flexShrink: 0 },
};

export default ClubDetail;
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../utils/axios";
import toast from "react-hot-toast";

const Noticeboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", expiresAt: "" });

  const canPost = ["super_admin", "dept_admin", "faculty"].includes(user?.role);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const res = await api.get("/notices");
      setNotices(res.data.notices);
    } catch {
      toast.error("Failed to load notices");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!form.title.trim() || !form.body.trim())
      return toast.error("Title and body are required");
    try {
      const res = await api.post("/notices", form);
      setNotices([res.data.notice, ...notices]);
      setShowCreate(false);
      setForm({ title: "", body: "", expiresAt: "" });
      toast.success("Notice posted!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post notice");
    }
  };

  const handlePin = async (noticeId) => {
    try {
      const res = await api.put(`/notices/${noticeId}/pin`);
      setNotices(
        notices.map((n) =>
          n._id === noticeId ? { ...n, pinned: res.data.pinned } : n
        )
      );
      toast.success(res.data.message);
    } catch {
      toast.error("Failed to pin notice");
    }
  };

  const handleDelete = async (noticeId) => {
    try {
      await api.delete(`/notices/${noticeId}`);
      setNotices(notices.filter((n) => n._id !== noticeId));
      toast.success("Notice deleted");
    } catch {
      toast.error("Failed to delete notice");
    }
  };

  if (loading)
    return <div style={styles.loading}>Loading notices...</div>;

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.title}>📢 Notice Board</h2>
        {canPost && (
          <button style={styles.btn} onClick={() => setShowCreate(!showCreate)}>
            + Post Notice
          </button>
        )}
      </div>

      {!canPost && (
        <div style={styles.infoBox}>
          📌 Only faculty and admins can post notices. Students can view all notices here.
        </div>
      )}

      {/* Create Notice Form */}
      {showCreate && canPost && (
        <div style={styles.card}>
          <h3 style={{ marginBottom: "16px" }}>Post New Notice</h3>
          <input
            style={styles.input}
            placeholder="Notice Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            style={{ ...styles.input, resize: "none", marginTop: "8px" }}
            placeholder="Notice Content"
            rows={4}
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
          />
          <div style={{ marginTop: "8px" }}>
            <label style={styles.label}>
              Expiry Date (optional)
            </label>
            <input
              style={styles.input}
              type="datetime-local"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </div>
          <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
            <button style={styles.btn} onClick={handleCreate}>
              Post
            </button>
            <button
              style={{ ...styles.btn, background: "#65676b" }}
              onClick={() => setShowCreate(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Notices List */}
      {notices.length === 0 ? (
        <div style={styles.card}>No notices yet.</div>
      ) : (
        notices.map((notice) => (
          <div
            key={notice._id}
            style={{
              ...styles.noticeCard,
              borderLeft: notice.pinned
                ? "4px solid #1877f2"
                : "4px solid transparent",
            }}
          >
            <div style={styles.noticeHeader}>
              <div style={styles.noticeTitleRow}>
                {notice.pinned && (
                  <span style={styles.pinnedBadge}>📌 Pinned</span>
                )}
                <h3 style={styles.noticeTitle}>{notice.title}</h3>
              </div>
              <div style={styles.noticeActions}>
                {["super_admin", "dept_admin"].includes(user?.role) && (
                  <button
                    style={styles.iconBtn}
                    onClick={() => handlePin(notice._id)}
                  >
                    {notice.pinned ? "📌" : "📍"}
                  </button>
                )}
                {canPost && (
                  <button
                    style={styles.iconBtn}
                    onClick={() => handleDelete(notice._id)}
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>

            <p style={styles.noticeBody}>{notice.body}</p>

            <div style={styles.noticeMeta}>
              <span>
                Posted by{" "}
                <strong>{notice.postedBy?.name}</strong>{" "}
                ({notice.postedBy?.role?.replace("_", " ")})
              </span>
              <span>{new Date(notice.createdAt).toLocaleDateString()}</span>
              {notice.expiresAt && (
                <span style={{ color: "#e41e3f" }}>
                  Expires: {new Date(notice.expiresAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

const styles = {
  wrapper: {
    maxWidth: "750px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  loading: {
    textAlign: "center",
    padding: "40px",
    color: "#65676b",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: "24px",
    fontWeight: "700",
  },
  btn: {
    background: "#1877f2",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
  infoBox: {
    background: "#e7f3ff",
    color: "#1877f2",
    padding: "12px 16px",
    borderRadius: "8px",
    fontSize: "14px",
  },
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  input: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    outline: "none",
    fontFamily: "inherit",
  },
  label: {
    fontSize: "13px",
    color: "#65676b",
    display: "block",
    marginBottom: "4px",
  },
  noticeCard: {
    background: "#fff",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  noticeHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "10px",
  },
  noticeTitleRow: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  pinnedBadge: {
    fontSize: "12px",
    color: "#1877f2",
    fontWeight: "600",
  },
  noticeTitle: {
    fontSize: "18px",
    fontWeight: "700",
  },
  noticeActions: {
    display: "flex",
    gap: "8px",
  },
  iconBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "18px",
    padding: "4px",
  },
  noticeBody: {
    fontSize: "15px",
    lineHeight: "1.6",
    color: "#1c1e21",
    marginBottom: "12px",
  },
  noticeMeta: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
    fontSize: "13px",
    color: "#65676b",
    borderTop: "1px solid #f0f2f5",
    paddingTop: "10px",
  },
};

export default Noticeboard;
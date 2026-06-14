import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../utils/axios";
import toast from "react-hot-toast";

const Clubs = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", category: "technical" });

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    try {
      const res = await api.get("/clubs");
      setClubs(res.data.clubs);
    } catch {
      toast.error("Failed to load clubs");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!form.name.trim()) return toast.error("Club name is required");
    try {
      const res = await api.post("/clubs", form);
      setClubs([res.data.club, ...clubs]);
      setShowCreate(false);
      setForm({ name: "", description: "", category: "technical" });
      toast.success("Club created!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create club");
    }
  };

  const handleJoin = async (clubId) => {
    try {
      const res = await api.put(`/clubs/${clubId}/join`);
      setClubs(clubs.map((c) =>
        c._id === clubId
          ? {
              ...c,
              members: res.data.joined
                ? [...c.members, { _id: user._id }]
                : c.members.filter((m) => m._id !== user._id),
            }
          : c
      ));
      toast.success(res.data.message);
    } catch {
      toast.error("Failed to join club");
    }
  };

  if (loading) return <div style={styles.loading}>Loading clubs...</div>;

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.title}>🎭 Campus Clubs</h2>
        <button style={styles.btn} onClick={() => setShowCreate(!showCreate)}>
          + Create Club
        </button>
      </div>

      {/* Create Club Form */}
      {showCreate && (
        <div style={styles.card}>
          <h3 style={{ marginBottom: "16px" }}>Create New Club</h3>
          <input
            style={styles.input}
            placeholder="Club Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <textarea
            style={{ ...styles.input, resize: "none", marginTop: "8px" }}
            placeholder="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <select
            style={{ ...styles.input, marginTop: "8px" }}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="technical">Technical</option>
            <option value="cultural">Cultural</option>
            <option value="sports">Sports</option>
            <option value="academic">Academic</option>
            <option value="social">Social</option>
          </select>
          <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
            <button style={styles.btn} onClick={handleCreate}>
              Create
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

      {/* Clubs Grid */}
      {clubs.length === 0 ? (
        <div style={styles.card}>No clubs yet. Create the first one!</div>
      ) : (
        <div style={styles.grid}>
          {clubs.map((club) => {
            const isMember = club.members.some(
              (m) => m._id === user._id || m === user._id
            );
            return (
              <div key={club._id} style={styles.clubCard}>
                <div style={styles.clubAvatar}>
                  {club.avatar ? (
                    <img src={club.avatar} alt={club.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    club.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div style={styles.clubInfo}>
                  <h3
                    style={styles.clubName}
                    onClick={() => navigate(`/clubs/${club._id}`)}
                  >
                    {club.name}
                  </h3>
                  <span style={styles.categoryBadge}>{club.category}</span>
                  <p style={styles.clubDesc}>{club.description}</p>
                  <div style={styles.clubMeta}>
                    👥 {club.members.length} members
                  </div>
                  <button
                    style={{
                      ...styles.joinBtn,
                      background: isMember ? "#fff" : "#1877f2",
                      color: isMember ? "#1877f2" : "#fff",
                      border: isMember ? "1px solid #1877f2" : "none",
                    }}
                    onClick={() => handleJoin(club._id)}
                  >
                    {isMember ? "Leave" : "Join"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const styles = {
  wrapper: {
    maxWidth: "900px",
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
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "16px",
  },
  clubCard: {
    background: "#fff",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: "8px",
  },
  clubAvatar: {
    width: "64px",
    height: "64px",
    borderRadius: "50%",
    background: "#1877f2",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    fontWeight: "700",
    overflow: "hidden",
  },
  clubInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "6px",
    width: "100%",
  },
  clubName: {
    fontSize: "17px",
    fontWeight: "700",
    cursor: "pointer",
    color: "#1877f2",
  },
  categoryBadge: {
    background: "#e7f3ff",
    color: "#1877f2",
    padding: "2px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  clubDesc: {
    color: "#65676b",
    fontSize: "13px",
    lineHeight: "1.4",
  },
  clubMeta: {
    color: "#65676b",
    fontSize: "13px",
  },
  joinBtn: {
    padding: "8px 24px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
    marginTop: "4px",
    width: "100%",
  },
};

export default Clubs;
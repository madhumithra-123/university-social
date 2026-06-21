import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { logout } from "../../features/auth/authSlice";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import api from "../../utils/axios";

let socket;

const Layout = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);

useEffect(() => {
  if (user) {
    socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
      withCredentials: true,
    });

    // Join on initial connect
    socket.on("connect", () => {
      socket.emit("join", user._id);
    });

    // Re-join after reconnect (important for Render free tier sleep/wake)
    socket.on("reconnect", () => {
      socket.emit("join", user._id);
    });

    socket.on("notification", (data) => {
      setNotifications((prev) => [data, ...prev]);
      toast(data.message, { icon: "🔔" });
    });
  }
  return () => {
    if (socket) socket.disconnect();
  };
}, [user]);

  const handleLogout = async () => {
    if (socket) socket.disconnect();
    await dispatch(logout());
    toast.success("Logged out!");
    navigate("/login");
  };

  const handleSearch = async (e) => {
    const val = e.target.value;
    setSearch(val);
    if (val.trim().length < 2) return setSearchResults([]);
    try {
      const res = await api.get(`/users/search?q=${val}`);
      setSearchResults(res.data.users);
    } catch {
      setSearchResults([]);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f0f2f5" }}>
      {/* Navbar */}
      <nav style={styles.nav}>
        <Link to="/feed" style={styles.logo}>
          🎓 UniSocial
        </Link>
        <Link to="/clubs" style={styles.navLink}>🎭 Clubs</Link>
        <Link to="/notices" style={styles.navLink}>📢 Notices</Link>
        <div style={styles.navRight}>
          {/* Search */}
          <div style={{ position: "relative" }}>
            <input
              style={styles.searchInput}
              placeholder="Search users..."
              value={search}
              onChange={handleSearch}
            />
            {searchResults.length > 0 && (
              <div style={styles.searchDropdown}>
                {searchResults.map((u) => (
                  <div
                    key={u._id}
                    style={styles.searchItem}
                    onClick={() => {
                      navigate(`/profile/${u._id}`);
                      setSearch("");
                      setSearchResults([]);
                    }}
                  >
                    <div style={styles.searchAvatar}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: "600", fontSize: "14px" }}>
                        {u.name}
                      </div>
                      <div style={{ color: "#65676b", fontSize: "12px" }}>
                        {u.branch} • Year {u.year}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <div style={{ position: "relative" }}>
            <button
              style={styles.bellBtn}
              onClick={() => setShowNotif(!showNotif)}
            >
              🔔
              {notifications.length > 0 && (
                <span style={styles.badge}>{notifications.length}</span>
              )}
            </button>

            {showNotif && (
              <div style={styles.notifDropdown}>
                <div style={styles.notifHeader}>
                  <span style={{ fontWeight: "700" }}>Notifications</span>
                  <span
                    style={{
                      color: "#1877f2",
                      cursor: "pointer",
                      fontSize: "13px",
                    }}
                    onClick={() => setNotifications([])}
                  >
                    Clear all
                  </span>
                </div>
                {notifications.length === 0 ? (
                  <div style={styles.notifEmpty}>No notifications yet</div>
                ) : (
                  notifications.map((notif, i) => (
                    <div key={i} style={styles.notifItem}>
                      {notif.type === "like" ? "👍" : "💬"} {notif.message}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <Link to={`/profile/${user?._id}`} style={styles.navLink}>
            {user?.name}
          </Link>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </nav>

      {/* Page Content */}
      <div style={styles.container}>{children}</div>
    </div>
  );
};

const styles = {
  nav: {
    background: "#fff",
    padding: "0 24px",
    height: "60px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  logo: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#1877f2",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  navLink: {
    fontWeight: "600",
    color: "#1c1e21",
  },
  logoutBtn: {
    background: "#1877f2",
    color: "#fff",
    border: "none",
    padding: "8px 16px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
  },
  bellBtn: {
    background: "none",
    border: "none",
    fontSize: "20px",
    cursor: "pointer",
    position: "relative",
    padding: "4px",
  },
  badge: {
    position: "absolute",
    top: "-4px",
    right: "-4px",
    background: "#e41e3f",
    color: "#fff",
    borderRadius: "50%",
    width: "18px",
    height: "18px",
    fontSize: "11px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
  },
  notifDropdown: {
    position: "absolute",
    right: 0,
    top: "40px",
    background: "#fff",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
    width: "300px",
    zIndex: 200,
    overflow: "hidden",
  },
  notifHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 16px",
    borderBottom: "1px solid #f0f2f5",
  },
  notifEmpty: {
    padding: "20px",
    textAlign: "center",
    color: "#65676b",
  },
  notifItem: {
    padding: "12px 16px",
    borderBottom: "1px solid #f0f2f5",
    fontSize: "14px",
    cursor: "pointer",
  },
  searchInput: {
    padding: "8px 16px",
    borderRadius: "20px",
    border: "1px solid #ddd",
    background: "#f0f2f5",
    fontSize: "14px",
    outline: "none",
    width: "200px",
  },
  searchDropdown: {
    position: "absolute",
    top: "40px",
    left: 0,
    background: "#fff",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
    width: "250px",
    zIndex: 200,
    overflow: "hidden",
  },
  searchItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px 16px",
    cursor: "pointer",
    borderBottom: "1px solid #f0f2f5",
  },
  searchAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "#1877f2",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    flexShrink: 0,
  },
  container: {
    maxWidth: "1100px",
    margin: "24px auto",
    padding: "0 16px",
  },
};

export default Layout;
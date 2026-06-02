import { Link, useNavigate } from "react-router-dom";
import auth from "../services/auth";

const Navbar = () => {
  const navigate = useNavigate();
  const user = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user"))
    : null;

  const handleLogout = () => {
    auth.logout();
    navigate("/login");
  };

  const userInitials = user?.email?.charAt(0).toUpperCase() || "U";

  return (
    <nav className="nav">
      <div style={styles.brand}>
        <Link to="/dashboard" style={styles.brandLink}>
          📚 LearningHub
        </Link>
      </div>

      <div style={styles.navMenu}>
        <Link to="/dashboard" style={styles.navLink}>
          🏠 Dashboard
        </Link>
        <Link to="/courses" style={styles.navLink}>
          📖 Courses
        </Link>
      </div>

      <div style={styles.navUser}>
        <div className="user-avatar">{userInitials}</div>
        <div style={styles.userInfo}>
          <p style={styles.userName}>
            {user?.email?.split("@")[0] || "User"}
          </p>
          <p style={styles.userRole}>
            {user?.role === "ADMIN" ? "Instructor" : "Student"}
          </p>
        </div>
        <button
          style={styles.logoutBtn}
          onClick={handleLogout}
          title="Sign out"
        >
          🚪
        </button>
      </div>
    </nav>
  );
};

const styles = {
  brand: {
    display: "flex",
    alignItems: "center",
  },
  brandLink: {
    fontSize: "18px",
    fontWeight: "700",
    color: "var(--light)",
    textDecoration: "none",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "opacity 0.2s ease",
  },

  navMenu: {
    display: "flex",
    gap: "24px",
  },
  navLink: {
    color: "var(--light)",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "color 0.2s ease",
  },

  navUser: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  userInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  userName: {
    margin: "0",
    fontSize: "13px",
    fontWeight: "600",
    color: "var(--light)",
  },
  userRole: {
    margin: "0",
    fontSize: "11px",
    color: "rgba(255, 255, 255, 0.7)",
  },

  logoutBtn: {
    background: "transparent",
    border: "none",
    fontSize: "20px",
    cursor: "pointer",
    padding: "8px 12px",
    borderRadius: "var(--radius)",
    transition: "background 0.2s ease",
  },
};

export default Navbar;


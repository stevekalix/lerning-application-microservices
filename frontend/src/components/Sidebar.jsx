import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div style={styles.sidebarContent}>
        <div className="sidebar-menu">
          <h3>Main</h3>

          <Link
            to="/dashboard"
            className={`sidebar-link ${isActive("/dashboard") ? "active" : ""}`}
          >
            <span>🏠</span>
            <span>Dashboard</span>
          </Link>

          <Link
            to="/courses"
            className={`sidebar-link ${isActive("/courses") ? "active" : ""}`}
          >
            <span>📚</span>
            <span>Courses</span>
          </Link>
        </div>

        <div className="sidebar-menu">
          <h3>Learning</h3>

          <Link
            to="/courses"
            style={styles.sidebarFakeLink}
            className="sidebar-link"
          >
            <span>⏱️</span>
            <span>My Learning</span>
          </Link>

          <Link
            to="/courses"
            style={styles.sidebarFakeLink}
            className="sidebar-link"
          >
            <span>📊</span>
            <span>Progress</span>
          </Link>

          <Link
            to="/courses"
            style={styles.sidebarFakeLink}
            className="sidebar-link"
          >
            <span>🏆</span>
            <span>Achievements</span>
          </Link>
        </div>

        <div className="sidebar-menu">
          <h3>Resources</h3>

          <Link
            to="/courses"
            style={styles.sidebarFakeLink}
            className="sidebar-link"
          >
            <span>❓</span>
            <span>Help & Support</span>
          </Link>

          <Link
            to="/courses"
            style={styles.sidebarFakeLink}
            className="sidebar-link"
          >
            <span>⚙️</span>
            <span>Settings</span>
          </Link>
        </div>
      </div>

      <div style={styles.sidebarFooter}>
        <div style={styles.upgradeBox}>
          <div style={styles.upgradeIcon}>👑</div>
          <h4 style={styles.upgradeTitle}>Go Premium</h4>
          <p style={styles.upgradeDesc}>Unlock advanced features</p>
          <button style={styles.upgradeBtn}>Learn More</button>
        </div>
      </div>
    </aside>
  );
};

const styles = {
  sidebarContent: {
    flex: 1,
  },
  sidebarFakeLink: {
    cursor: "pointer",
  },
  sidebarFooter: {
    paddingTop: "20px",
    borderTop: "1px solid rgba(255, 255, 255, 0.1)",
    marginTop: "auto",
  },
  upgradeBox: {
    background: "linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)",
    borderRadius: "var(--radius)",
    padding: "16px",
    textAlign: "center",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  },
  upgradeIcon: {
    fontSize: "24px",
    marginBottom: "8px",
  },
  upgradeTitle: {
    margin: "0 0 4px 0",
    fontSize: "13px",
    fontWeight: "700",
    color: "var(--light)",
  },
  upgradeDesc: {
    margin: "0 0 12px 0",
    fontSize: "11px",
    color: "rgba(255, 255, 255, 0.7)",
  },
  upgradeBtn: {
    width: "100%",
    padding: "8px 12px",
    background: "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
    color: "var(--light)",
    border: "none",
    borderRadius: "var(--radius)",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
};

export default Sidebar;


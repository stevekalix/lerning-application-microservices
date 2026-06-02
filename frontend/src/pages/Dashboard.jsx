import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

const Dashboard = () => {
  const [stats, setStats] = useState({
    enrolled: 12,
    completed: 3,
    inProgress: 5,
    hoursLearned: 24,
  });

  const [userName] = useState(() => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user).email.split("@")[0] : "Learner";
  });

  return (
    <div>
      {/* Welcome Section */}
      <div style={styles.welcomeCard}>
        <div style={styles.welcomeContent}>
          <h1 style={styles.welcomeTitle}>
            Welcome back, <span style={styles.highlight}>{userName}</span>! 🎉
          </h1>
          <p style={styles.welcomeDesc}>
            Keep learning and growing. Your skills are your best investment.
          </p>
          <Link className="button" to="/courses">
            Browse Courses
          </Link>
        </div>
        <div style={styles.welcomeIllustration}>📚</div>
      </div>

      {/* Stats Grid */}
      <h2 style={styles.sectionTitle}>Your Learning Progress</h2>
      <div className="stats-grid">
        <StatCard
          icon="📖"
          label="Courses Enrolled"
          value={stats.enrolled}
          change="+2 this month"
        />
        <StatCard
          icon="✅"
          label="Completed"
          value={stats.completed}
          change="25% of enrolled"
        />
        <StatCard
          icon="⏱️"
          label="In Progress"
          value={stats.inProgress}
          change="Active courses"
        />
        <StatCard
          icon="⏰"
          label="Hours Learned"
          value={stats.hoursLearned}
          change="+3 this week"
        />
      </div>

      {/* Quick Actions */}
      <h2 style={styles.sectionTitle}>Quick Actions</h2>
      <div style={styles.actionsGrid}>
        <ActionCard
          title="Continue Learning"
          desc="Resume your last course"
          icon="▶️"
          link="/courses"
        />
        <ActionCard
          title="Explore Courses"
          desc="Find new topics to learn"
          icon="🔍"
          link="/courses"
        />
        <ActionCard
          title="My Progress"
          desc="View detailed statistics"
          icon="📊"
          link="/courses"
        />
        <ActionCard
          title="Get Certificate"
          desc="Earn recognition for completion"
          icon="🏆"
          link="/courses"
        />
      </div>

      {/* Recent Activity */}
      <h2 style={styles.sectionTitle}>Recent Activity</h2>
      <div className="card">
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeader}>
              <th>Course</th>
              <th>Progress</th>
              <th>Last Accessed</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={styles.tableCell}>React Fundamentals</td>
              <td style={styles.tableCell}>
                <ProgressBar percent={75} />
              </td>
              <td style={styles.tableCell}>2 hours ago</td>
            </tr>
            <tr>
              <td style={styles.tableCell}>JavaScript Advanced</td>
              <td style={styles.tableCell}>
                <ProgressBar percent={50} />
              </td>
              <td style={styles.tableCell}>5 hours ago</td>
            </tr>
            <tr>
              <td style={styles.tableCell}>Web Design Basics</td>
              <td style={styles.tableCell}>
                <ProgressBar percent={30} />
              </td>
              <td style={styles.tableCell}>1 day ago</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, change }) => (
  <div className="stat-card">
    <div style={styles.statIcon}>{icon}</div>
    <div className="stat-card-label">{label}</div>
    <div className="stat-card-value">{value}</div>
    <div className="stat-card-change">{change}</div>
  </div>
);

const ActionCard = ({ title, desc, icon, link }) => (
  <Link to={link} style={styles.actionCard}>
    <div style={styles.actionIcon}>{icon}</div>
    <h4 style={styles.actionTitle}>{title}</h4>
    <p style={styles.actionDesc}>{desc}</p>
    <span style={styles.arrow}>→</span>
  </Link>
);

const ProgressBar = ({ percent }) => (
  <div style={styles.progressOuter}>
    <div style={{ ...styles.progressInner, width: `${percent}%` }}></div>
    <span style={styles.progressText}>{percent}%</span>
  </div>
);

const styles = {
  // Welcome Section
  welcomeCard: {
    background: "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
    borderRadius: "var(--radius-lg)",
    padding: "40px",
    marginBottom: "40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    color: "var(--light)",
    boxShadow: "0 10px 30px rgba(99, 102, 241, 0.2)",
  },
  welcomeContent: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: "32px",
    fontWeight: "700",
    marginBottom: "16px",
  },
  highlight: {
    background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  welcomeDesc: {
    fontSize: "16px",
    marginBottom: "24px",
    opacity: 0.95,
  },
  welcomeIllustration: {
    fontSize: "80px",
    marginLeft: "40px",
  },

  // Section Title
  sectionTitle: {
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "20px",
    color: "var(--dark)",
  },

  // Stat Card
  statIcon: {
    fontSize: "28px",
    marginBottom: "12px",
  },

  // Actions Grid
  actionsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    marginBottom: "40px",
  },
  actionCard: {
    background: "var(--light)",
    border: "1px solid var(--gray-200)",
    borderRadius: "var(--radius-lg)",
    padding: "24px",
    textDecoration: "none",
    boxShadow: "var(--shadow-md)",
    transition: "all 0.3s ease",
    position: "relative",
    overflow: "hidden",
    cursor: "pointer",
    display: "block",
  },
  actionIcon: {
    fontSize: "32px",
    marginBottom: "12px",
  },
  actionTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "var(--dark)",
    margin: "0 0 8px 0",
  },
  actionDesc: {
    fontSize: "13px",
    color: "var(--gray-600)",
    margin: "0",
  },
  arrow: {
    position: "absolute",
    right: "24px",
    bottom: "24px",
    fontSize: "24px",
    opacity: 0.5,
  },

  // Table
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  tableHeader: {
    background: "var(--gray-50)",
    borderBottom: "2px solid var(--gray-200)",
  },
  tableCell: {
    padding: "16px",
    textAlign: "left",
    borderBottom: "1px solid var(--gray-200)",
  },

  // Progress Bar
  progressOuter: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    position: "relative",
    height: "8px",
    background: "var(--gray-200)",
    borderRadius: "4px",
    overflow: "hidden",
  },
  progressInner: {
    height: "100%",
    background: "linear-gradient(90deg, var(--primary) 0%, var(--primary-light) 100%)",
    transition: "width 0.3s ease",
  },
  progressText: {
    fontSize: "12px",
    fontWeight: "600",
    color: "var(--dark)",
    marginLeft: "8px",
  },
};

export default Dashboard;


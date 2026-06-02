import { Link } from "react-router-dom";

const CourseCard = ({ course }) => {
  const categories = {
    development: "💻",
    design: "🎨",
    business: "💼",
    default: "📚",
  };

  const icon = categories[course.category] || categories.default;
  const progress = Math.floor(Math.random() * 100); // Placeholder

  return (
    <div className="course-card">
      <div className="course-card-cover">{icon}</div>
      <div className="course-card-body">
        <h3 className="course-card-title">{course.title}</h3>
        <p className="course-card-desc">{course.description}</p>

        <div className="course-card-meta">
          <span>👨‍🏫 {course.instructor}</span>
          <span>⭐ 4.8</span>
        </div>

        <div style={styles.progressContainer}>
          <div style={styles.progressLabel}>Progress</div>
          <div style={styles.progressBar}>
            <div
              style={{
                ...styles.progressFill,
                width: `${progress}%`,
              }}
            ></div>
          </div>
          <span style={styles.progressPercent}>{progress}%</span>
        </div>

        <div className="course-card-action">
          <Link
            className="button"
            to={`/courses/${course.courseId}`}
            style={{ flex: 1 }}
          >
            View Course
          </Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  progressContainer: {
    marginBottom: "16px",
  },
  progressLabel: {
    fontSize: "12px",
    fontWeight: "600",
    color: "var(--gray-600)",
    marginBottom: "6px",
  },
  progressBar: {
    display: "flex",
    height: "6px",
    background: "var(--gray-200)",
    borderRadius: "3px",
    overflow: "hidden",
    marginBottom: "4px",
  },
  progressFill: {
    background: "linear-gradient(90deg, var(--primary) 0%, var(--primary-light) 100%)",
    transition: "width 0.3s ease",
  },
  progressPercent: {
    fontSize: "12px",
    fontWeight: "600",
    color: "var(--primary)",
  },
};

export default CourseCard;


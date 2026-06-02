import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import courseService from "../services/courseService";
import enrollmentService from "../services/enrollmentService";

const CourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const loadCourse = async () => {
      try {
        setLoading(true);
        const data = await courseService.getById(courseId);
        setCourse(data);
      } catch (err) {
        setCourse(null);
        setMessage("Failed to load course");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    loadCourse();
  }, [courseId]);

  const handleEnroll = async () => {
    setMessage("");
    setEnrolling(true);
    try {
      await enrollmentService.enroll(courseId);
      setMessage("Successfully enrolled! Redirecting...");
      setMessageType("success");
      setTimeout(() => navigate("/courses"), 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Enrollment failed.");
      setMessageType("error");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="card" style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading course details...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="card" style={styles.errorContainer}>
        <div style={styles.errorIcon}>⚠️</div>
        <h3>Course not found</h3>
        <p>The course you're looking for doesn't exist.</p>
        <Link className="button" to="/courses">
          Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Course Hero */}
      <div style={styles.heroSection}>
        <div style={styles.heroBg}>📚</div>
        <div style={styles.heroContent}>
          <Link to="/courses" style={styles.backLink}>
            ← Back to Courses
          </Link>
          <h1 style={styles.courseTitle}>{course.title}</h1>
          <div style={styles.courseMeta}>
            <span>👨‍🏫 {course.instructor}</span>
            <span>⭐ 4.8 (120 reviews)</span>
            <span>👥 1,234 students</span>
          </div>
        </div>
      </div>

      {message && (
        <div className={`alert ${messageType}`} style={{ marginBottom: "20px" }}>
          {message}
        </div>
      )}

      <div style={styles.contentContainer}>
        {/* Main Content */}
        <div style={styles.mainContent}>
          <div className="card">
            <h2>About This Course</h2>
            <p style={styles.description}>{course.description}</p>

            <h3 style={styles.sectionHeading}>What You'll Learn</h3>
            <ul style={styles.learningList}>
              <li>Master core concepts and fundamentals</li>
              <li>Build real-world projects from scratch</li>
              <li>Best practices and industry standards</li>
              <li>Get personalized feedback and guidance</li>
            </ul>

            <h3 style={styles.sectionHeading}>Course Content</h3>
            <div style={styles.curriculumList}>
              <div style={styles.curriculumModule}>
                <span style={styles.moduleIcon}>📖</span>
                <div>
                  <h4 style={styles.moduleName}>Module 1: Introduction</h4>
                  <p style={styles.moduleDesc}>5 lessons • 45 minutes</p>
                </div>
              </div>
              <div style={styles.curriculumModule}>
                <span style={styles.moduleIcon}>🎥</span>
                <div>
                  <h4 style={styles.moduleName}>Module 2: Core Concepts</h4>
                  <p style={styles.moduleDesc}>8 lessons • 2 hours</p>
                </div>
              </div>
              <div style={styles.curriculumModule}>
                <span style={styles.moduleIcon}>💪</span>
                <div>
                  <h4 style={styles.moduleName}>Module 3: Advanced Topics</h4>
                  <p style={styles.moduleDesc}>6 lessons • 90 minutes</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={styles.sidebar}>
          <div className="card" style={styles.enrollCard}>
            <div style={styles.enrollPrice}>
              <span style={styles.price}>FREE</span>
              <span style={styles.badge}>Popular</span>
            </div>

            <button
              className="button"
              onClick={handleEnroll}
              disabled={enrolling}
              style={{
                width: "100%",
                opacity: enrolling ? 0.6 : 1,
                marginBottom: "12px",
              }}
            >
              {enrolling ? "Enrolling..." : "Enroll Now"}
            </button>

            <Link
              className="button outline"
              to={`/courses/${courseId}/video`}
              style={{ width: "100%", textAlign: "center" }}
            >
              Preview Course
            </Link>

            <div style={styles.courseStats}>
              <div style={styles.stat}>
                <div style={styles.statValue}>🎓</div>
                <div style={styles.statLabel}>Certificate</div>
              </div>
              <div style={styles.stat}>
                <div style={styles.statValue}>⏱️</div>
                <div style={styles.statLabel}>Self-paced</div>
              </div>
              <div style={styles.stat}>
                <div style={styles.statValue}>🏆</div>
                <div style={styles.statLabel}>Beginner</div>
              </div>
            </div>

            <div style={styles.shareSection}>
              <h4 style={styles.shareTitle}>Share Course</h4>
              <div style={styles.shareButtons}>
                <button style={styles.shareBtn}>📱</button>
                <button style={styles.shareBtn}>💬</button>
                <button style={styles.shareBtn}>✉️</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  heroSection: {
    background: "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
    borderRadius: "var(--radius-lg)",
    padding: "40px",
    color: "var(--light)",
    marginBottom: "32px",
    display: "flex",
    gap: "24px",
    alignItems: "flex-start",
  },
  heroBg: {
    fontSize: "80px",
    opacity: 0.3,
  },
  heroContent: {
    flex: 1,
  },
  backLink: {
    display: "inline-block",
    color: "var(--light)",
    fontSize: "14px",
    marginBottom: "12px",
    opacity: 0.9,
  },
  courseTitle: {
    fontSize: "36px",
    fontWeight: "700",
    marginBottom: "12px",
    lineHeight: 1.2,
  },
  courseMeta: {
    display: "flex",
    gap: "20px",
    fontSize: "14px",
    opacity: 0.95,
  },

  contentContainer: {
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    gap: "24px",
  },
  mainContent: {
    display: "flex",
    flexDirection: "column",
  },
  sidebar: {
    display: "flex",
    flexDirection: "column",
  },

  description: {
    fontSize: "15px",
    color: "var(--gray-600)",
    lineHeight: 1.8,
    marginBottom: "24px",
  },

  sectionHeading: {
    fontSize: "18px",
    fontWeight: "700",
    color: "var(--dark)",
    marginTop: "28px",
    marginBottom: "16px",
  },

  learningList: {
    listStyle: "none",
    padding: 0,
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  learningListItem: {
    fontSize: "15px",
    color: "var(--gray-600)",
    paddingLeft: "28px",
    position: "relative",
  },

  curriculumList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  curriculumModule: {
    display: "flex",
    gap: "12px",
    padding: "16px",
    background: "var(--gray-50)",
    borderRadius: "var(--radius)",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  moduleIcon: {
    fontSize: "24px",
  },
  moduleName: {
    fontSize: "14px",
    fontWeight: "600",
    color: "var(--dark)",
    margin: "0 0 4px 0",
  },
  moduleDesc: {
    fontSize: "12px",
    color: "var(--gray-600)",
    margin: "0",
  },

  enrollCard: {
    position: "sticky",
    top: "100px",
  },
  enrollPrice: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
  },
  price: {
    fontSize: "28px",
    fontWeight: "700",
    color: "var(--primary)",
  },
  badge: {
    background: "var(--secondary)",
    color: "var(--light)",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "600",
  },

  courseStats: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "12px",
    marginTop: "20px",
    paddingTop: "20px",
    borderTop: "1px solid var(--gray-200)",
  },
  stat: {
    textAlign: "center",
  },
  statValue: {
    fontSize: "20px",
    marginBottom: "4px",
  },
  statLabel: {
    fontSize: "11px",
    color: "var(--gray-600)",
    fontWeight: "500",
  },

  shareSection: {
    marginTop: "20px",
    paddingTop: "20px",
    borderTop: "1px solid var(--gray-200)",
  },
  shareTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "var(--dark)",
    margin: "0 0 12px 0",
  },
  shareButtons: {
    display: "flex",
    gap: "8px",
  },
  shareBtn: {
    flex: 1,
    padding: "10px",
    background: "var(--gray-100)",
    border: "none",
    borderRadius: "var(--radius)",
    fontSize: "18px",
    cursor: "pointer",
    transition: "background 0.2s ease",
  },

  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 20px",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid var(--gray-200)",
    borderTop: "4px solid var(--primary)",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
    marginBottom: "16px",
  },

  errorContainer: {
    textAlign: "center",
    padding: "40px 20px",
  },
  errorIcon: {
    fontSize: "48px",
    marginBottom: "16px",
  },
};

export default CourseDetails;


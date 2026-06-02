import { useState } from "react";
import { useParams, Link } from "react-router-dom";

const VideoPlayer = () => {
  const { courseId } = useParams();
  const [isPlaying, setIsPlaying] = useState(false);

  const modules = [
    {
      id: 1,
      title: "Module 1: Introduction",
      lessons: [
        { id: 1, title: "Welcome to the Course", duration: "5:30" },
        { id: 2, title: "Course Overview", duration: "8:15" },
        { id: 3, title: "Getting Started", duration: "12:45" },
      ],
    },
    {
      id: 2,
      title: "Module 2: Core Concepts",
      lessons: [
        { id: 4, title: "Understanding Basics", duration: "15:20" },
        { id: 5, title: "Advanced Techniques", duration: "22:10" },
      ],
    },
  ];

  return (
    <div>
      {/* Video Header */}
      <div style={styles.header}>
        <Link to={`/courses/${courseId}`} style={styles.backLink}>
          ← Back to Course
        </Link>
        <h1 style={styles.title}>Welcome to the Course</h1>
        <p style={styles.meta}>Module 1 • Lesson 1 • 5:30 duration</p>
      </div>

      <div style={styles.container}>
        {/* Video Player */}
        <div style={styles.videoSection}>
          <div style={styles.videoContainer}>
            {isPlaying ? (
              <iframe
                width="100%"
                height="100%"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                title="Course Video"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  borderRadius: "var(--radius-lg)",
                }}
              ></iframe>
            ) : (
              <div style={styles.videoPlaceholder}>
                <button
                  style={styles.playButton}
                  onClick={() => setIsPlaying(true)}
                >
                  ▶️
                </button>
              </div>
            )}
          </div>

          {/* Video Description */}
          <div className="card" style={{ marginTop: "20px" }}>
            <h2 style={styles.videoTitle}>Welcome to the Course</h2>

            <div style={styles.videoStats}>
              <div style={styles.stat}>
                <span style={styles.statLabel}>Instructor</span>
                <span style={styles.statValue}>John Doe</span>
              </div>
              <div style={styles.stat}>
                <span style={styles.statLabel}>Duration</span>
                <span style={styles.statValue}>5:30</span>
              </div>
              <div style={styles.stat}>
                <span style={styles.statLabel}>Level</span>
                <span style={styles.statValue}>Beginner</span>
              </div>
              <div style={styles.stat}>
                <span style={styles.statLabel}>Progress</span>
                <span style={styles.statValue}>0%</span>
              </div>
            </div>

            <h3 style={styles.sectionTitle}>About This Lesson</h3>
            <p style={styles.description}>
              In this introductory lesson, you'll get a comprehensive overview of the course,
              understand the learning objectives, and prepare yourself for the journey ahead.
              We'll cover the main topics and what you can expect to learn.
            </p>

            <h3 style={styles.sectionTitle}>Resources</h3>
            <div style={styles.resourcesGrid}>
              <a href="#" style={styles.resource}>
                📄 Lesson Notes
              </a>
              <a href="#" style={styles.resource}>
                📥 Download Materials
              </a>
              <a href="#" style={styles.resource}>
                💬 Discussion Forum
              </a>
              <a href="#" style={styles.resource}>
                📚 Additional Reading
              </a>
            </div>

            <div style={styles.actionButtons}>
              <button style={styles.completeBtn}>✅ Mark as Complete</button>
              <button style={styles.nextBtn}>Next Lesson →</button>
            </div>
          </div>
        </div>

        {/* Sidebar - Curriculum */}
        <div style={styles.sidebar}>
          <div className="card">
            <h3 style={styles.curriculumTitle}>Course Curriculum</h3>

            {modules.map((module) => (
              <div key={module.id} style={styles.module}>
                <div style={styles.moduleHeader}>
                  <h4 style={styles.moduleName}>{module.title}</h4>
                  <span style={styles.lessonCount}>{module.lessons.length} lessons</span>
                </div>

                {module.lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    style={styles.lesson}
                    onClick={() => {
                      setIsPlaying(false);
                    }}
                  >
                    <span style={styles.lessonIcon}>▶️</span>
                    <div style={styles.lessonDetails}>
                      <p style={styles.lessonTitle}>{lesson.title}</p>
                      <p style={styles.lessonDuration}>{lesson.duration}</p>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Notes Section */}
          <div className="card" style={{ marginTop: "20px" }}>
            <h3 style={styles.notesTitle}>My Notes</h3>
            <textarea
              placeholder="Add personal notes for this lesson..."
              style={styles.notesInput}
            />
            <button style={styles.saveBtn}>Save Notes</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  header: {
    marginBottom: "24px",
  },
  backLink: {
    display: "inline-block",
    color: "var(--primary)",
    textDecoration: "none",
    fontSize: "14px",
    marginBottom: "12px",
    fontWeight: "500",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "var(--dark)",
    marginBottom: "8px",
  },
  meta: {
    fontSize: "14px",
    color: "var(--gray-600)",
  },

  container: {
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    gap: "24px",
  },

  videoSection: {
    display: "flex",
    flexDirection: "column",
  },

  videoContainer: {
    aspectRatio: "16 / 9",
    background: "var(--dark)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    boxShadow: "var(--shadow-lg)",
  },

  videoPlaceholder: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
    height: "100%",
  },

  playButton: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    background: "rgba(255, 255, 255, 0.2)",
    border: "3px solid white",
    fontSize: "32px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  videoTitle: {
    fontSize: "24px",
    fontWeight: "700",
    color: "var(--dark)",
    marginBottom: "16px",
  },

  videoStats: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "12px",
    padding: "16px",
    background: "var(--gray-50)",
    borderRadius: "var(--radius)",
    marginBottom: "24px",
  },

  stat: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  statLabel: {
    fontSize: "12px",
    fontWeight: "600",
    color: "var(--gray-600)",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },

  statValue: {
    fontSize: "14px",
    fontWeight: "700",
    color: "var(--dark)",
  },

  sectionTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "var(--dark)",
    marginTop: "20px",
    marginBottom: "12px",
  },

  description: {
    fontSize: "14px",
    color: "var(--gray-600)",
    lineHeight: 1.8,
  },

  resourcesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "12px",
    marginTop: "12px",
  },

  resource: {
    padding: "12px",
    background: "var(--gray-50)",
    borderRadius: "var(--radius)",
    textDecoration: "none",
    color: "var(--primary)",
    fontWeight: "500",
    fontSize: "13px",
    textAlign: "center",
    transition: "all 0.2s ease",
    border: "1px solid var(--gray-200)",
  },

  actionButtons: {
    display: "flex",
    gap: "12px",
    marginTop: "24px",
    paddingTop: "24px",
    borderTop: "1px solid var(--gray-200)",
  },

  completeBtn: {
    flex: 1,
    padding: "12px 16px",
    background: "var(--success)",
    color: "var(--light)",
    border: "none",
    borderRadius: "var(--radius)",
    fontWeight: "600",
    cursor: "pointer",
  },

  nextBtn: {
    flex: 1,
    padding: "12px 16px",
    background: "var(--primary)",
    color: "var(--light)",
    border: "none",
    borderRadius: "var(--radius)",
    fontWeight: "600",
    cursor: "pointer",
  },

  sidebar: {},

  curriculumTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "var(--dark)",
    marginBottom: "16px",
  },

  module: {
    marginBottom: "16px",
    paddingBottom: "16px",
    borderBottom: "1px solid var(--gray-200)",
  },

  moduleHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },

  moduleName: {
    fontSize: "13px",
    fontWeight: "700",
    color: "var(--dark)",
    margin: "0",
  },

  lessonCount: {
    fontSize: "11px",
    color: "var(--gray-600)",
    background: "var(--gray-100)",
    padding: "2px 8px",
    borderRadius: "12px",
  },

  lesson: {
    display: "flex",
    gap: "12px",
    padding: "10px",
    borderRadius: "var(--radius)",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontSize: "13px",
    marginBottom: "4px",
  },

  lessonIcon: {
    fontSize: "14px",
    opacity: 0.5,
  },

  lessonDetails: {},

  lessonTitle: {
    margin: "0",
    fontSize: "12px",
    fontWeight: "500",
    color: "var(--dark)",
  },

  lessonDuration: {
    margin: "2px 0 0 0",
    fontSize: "11px",
    color: "var(--gray-600)",
  },

  notesTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "var(--dark)",
    marginBottom: "12px",
  },

  notesInput: {
    width: "100%",
    minHeight: "100px",
    padding: "12px",
    border: "1px solid var(--gray-200)",
    borderRadius: "var(--radius)",
    fontFamily: "inherit",
    fontSize: "13px",
    resize: "vertical",
    marginBottom: "12px",
  },

  saveBtn: {
    width: "100%",
    padding: "10px",
    background: "var(--primary)",
    color: "var(--light)",
    border: "none",
    borderRadius: "var(--radius)",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "13px",
  },
};

export default VideoPlayer;


import { useEffect, useState } from "react";
import courseService from "../services/courseService";
import CourseCard from "../components/CourseCard";

const CoursesList = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCourses = async () => {
      try {
        setLoading(true);
        const data = await courseService.list();
        setCourses(data || []);
        setFilteredCourses(data || []);
      } catch (err) {
        setCourses([]);
        setFilteredCourses([]);
        setError("Failed to load courses");
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  useEffect(() => {
    let result = courses;

    // Filter by search
    if (search) {
      result = result.filter(
        (course) =>
          course.title?.toLowerCase().includes(search.toLowerCase()) ||
          course.description?.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filter by category
    if (category !== "all") {
      result = result.filter((course) => course.category === category);
    }

    setFilteredCourses(result);
  }, [search, category, courses]);

  return (
    <div>
      {/* Header */}
      <div style={styles.headerSection}>
        <div>
          <h1 style={styles.pageTitle}>Explore Courses</h1>
          <p style={styles.pageDesc}>
            Choose from {courses.length} courses and start learning today
          </p>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      {/* Search & Filter Bar */}
      <div className="card" style={styles.filterCard}>
        <div style={styles.filterContainer}>
          <div style={styles.searchBox}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              type="text"
              className="input"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <select
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Categories</option>
            <option value="development">Development</option>
            <option value="design">Design</option>
            <option value="business">Business</option>
          </select>
        </div>
      </div>

      {/* Results Counter */}
      <p style={styles.resultsCounter}>
        Showing {filteredCourses.length} of {courses.length} courses
      </p>

      {/* Courses Grid */}
      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>Loading courses...</p>
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="course-grid">
          {filteredCourses.map((course) => (
            <CourseCard key={course.courseId} course={course} />
          ))}
        </div>
      ) : (
        <div className="card" style={styles.emptyState}>
          <div style={styles.emptyIcon}>🎓</div>
          <h3 style={styles.emptyTitle}>No courses found</h3>
          <p style={styles.emptyDesc}>
            Try adjusting your search or filters to find what you're looking for
          </p>
          <button
            className="button"
            onClick={() => {
              setSearch("");
              setCategory("all");
            }}
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

const styles = {
  headerSection: {
    marginBottom: "32px",
  },
  pageTitle: {
    fontSize: "32px",
    fontWeight: "700",
    color: "var(--dark)",
    marginBottom: "8px",
  },
  pageDesc: {
    fontSize: "16px",
    color: "var(--gray-600)",
  },

  filterCard: {
    marginBottom: "24px",
  },
  filterContainer: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },
  searchBox: {
    position: "relative",
    flex: 1,
    minWidth: "200px",
    display: "flex",
    alignItems: "center",
  },
  searchIcon: {
    position: "absolute",
    left: "16px",
    fontSize: "18px",
    opacity: 0.5,
  },
  searchInput: {
    paddingLeft: "44px !important",
    flex: 1,
  },
  filterSelect: {
    minWidth: "180px",
    appearance: "none",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236366f1' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 12px center",
    backgroundSize: "20px",
    paddingRight: "40px",
  },

  resultsCounter: {
    fontSize: "13px",
    color: "var(--gray-600)",
    marginBottom: "20px",
    fontWeight: "500",
  },

  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 20px",
    color: "var(--gray-600)",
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

  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
  },
  emptyIcon: {
    fontSize: "64px",
    marginBottom: "16px",
  },
  emptyTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "var(--dark)",
    marginBottom: "8px",
  },
  emptyDesc: {
    fontSize: "15px",
    color: "var(--gray-600)",
    marginBottom: "24px",
  },
};

export default CoursesList;


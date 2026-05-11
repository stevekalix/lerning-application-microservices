import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import courseService from "../services/courseService";
import enrollmentService from "../services/enrollmentService";

const CourseDetails = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadCourse = async () => {
      try {
        const data = await courseService.getById(courseId);
        setCourse(data);
      } catch (err) {
        setCourse(null);
      }
    };

    loadCourse();
  }, [courseId]);

  const handleEnroll = async () => {
    setMessage("");
    try {
      await enrollmentService.enroll(courseId);
      setMessage("Enrollment created.");
    } catch (err) {
      setMessage("Enrollment failed.");
    }
  };

  if (!course) {
    return <div className="card">Loading course...</div>;
  }

  return (
    <div className="card">
      <h2>{course.title}</h2>
      <p>{course.description}</p>
      <p>Instructor: {course.instructor}</p>
      <button className="button" onClick={handleEnroll}>
        Enroll
      </button>
      {message && <p>{message}</p>}
      <div style={{ marginTop: "12px" }}>
        <Link className="button secondary" to={`/courses/${courseId}/video`}>
          Watch video
        </Link>
      </div>
    </div>
  );
};

export default CourseDetails;


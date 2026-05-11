import { useEffect, useState } from "react";
import courseService from "../services/courseService";
import CourseCard from "../components/CourseCard";

const CoursesList = () => {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const data = await courseService.list();
        setCourses(data);
      } catch (err) {
        setCourses([]);
      }
    };

    loadCourses();
  }, []);

  return (
    <div>
      <h2>Courses</h2>
      <div className="course-grid">
        {courses.map((course) => (
          <CourseCard key={course.courseId} course={course} />
        ))}
      </div>
    </div>
  );
};

export default CoursesList;


import { Link } from "react-router-dom";

const CourseCard = ({ course }) => {
  return (
    <div className="card">
      <h4>{course.title}</h4>
      <p>{course.description}</p>
      <p>Instructor: {course.instructor}</p>
      <Link className="button" to={`/courses/${course.courseId}`}>
        View details
      </Link>
    </div>
  );
};

export default CourseCard;


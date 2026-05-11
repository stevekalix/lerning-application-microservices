import { Link } from "react-router-dom";

const Dashboard = () => {
  return (
    <div className="card">
      <h2>Dashboard</h2>
      <p>Welcome to the LMS MVP.</p>
      <Link className="button" to="/courses">
        Browse courses
      </Link>
    </div>
  );
};

export default Dashboard;


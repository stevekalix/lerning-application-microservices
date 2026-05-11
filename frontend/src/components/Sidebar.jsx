import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <h3>Navigation</h3>
      <div>
        <p>
          <Link to="/dashboard">Dashboard</Link>
        </p>
        <p>
          <Link to="/courses">Courses</Link>
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;


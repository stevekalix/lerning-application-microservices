import { Link, useNavigate } from "react-router-dom";
import auth from "../services/auth";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    auth.logout();
    navigate("/login");
  };

  return (
    <nav className="nav">
      <div>
        <Link to="/dashboard">LMS</Link>
      </div>
      <div>
        <button className="button secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;


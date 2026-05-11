import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import auth from "../services/auth";

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await auth.register({ email, password, role });
      navigate("/login");
    } catch (err) {
      setError("Registration failed.");
    }
  };

  return (
    <div className="card">
      <h2>Register</h2>
      <form className="form-stack" onSubmit={handleSubmit}>
        <input
          className="input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <input
          className="input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <select
          className="input"
          value={role}
          onChange={(event) => setRole(event.target.value)}
        >
          <option value="STUDENT">Student</option>
          <option value="ADMIN">Admin</option>
        </select>
        {error && <p>{error}</p>}
        <button className="button" type="submit">
          Create account
        </button>
      </form>
      <p>
        Already registered? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;


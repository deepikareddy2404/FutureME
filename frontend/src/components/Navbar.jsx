import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          <div className="logo-dot"></div>
          FutureMe
        </Link>
        <div className="nav-links">
          <Link to="/#how-it-works">How it works</Link>
          {user && <Link to="/app">Dashboard</Link>}
          {user && <Link to="/app/create">Create</Link>}
          {user && <Link to="/app/goals">Goals</Link>}
          {user && <Link to="/app/habits">Habits</Link>}
        </div>
        {user ? (
          <div className="nav-user-area" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Link to="/app/notifications" title="Notifications" style={{ fontSize: "18px" }}>🔔</Link>
            <Link to="/app/settings" title="Settings" style={{ fontSize: "18px" }}>⚙️</Link>
            <span className="text-secondary" style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              {user.name}
            </span>
            <button className="btn btn-secondary nav-btn" onClick={handleLogout}>
              Log out
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Link to="/login" className="btn btn-secondary nav-btn">
              Log in
            </Link>
            <Link to="/register" className="btn btn-primary nav-btn">
              Start Now
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

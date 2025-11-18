import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function VisitorNavbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: "Guest" });

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <nav
      className="navbar navbar-expand-lg fixed-top shadow-sm"
      style={{
        background: "rgba(255,255,255,0.93)",
        backdropFilter: "blur(10px)",
        padding: "0.7rem 1.5rem",
        borderBottom: "1px solid rgba(0,0,0,0.05)",
        zIndex: 1100,
      }}
    >
      <div className="container-fluid">
        {/* Brand */}
        <Link
          className="navbar-brand fw-bold text-success fs-4"
          to="/visitor"
          style={{
            letterSpacing: "0.5px",
          }}
        >
          EventSphare
        </Link>

        {/* Toggler for mobile */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#visitorNavbar"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Content */}
        <div className="collapse navbar-collapse justify-content-end" id="visitorNavbar">
          <ul className="navbar-nav align-items-center gap-2">
            <li className="nav-item">
              <Link
                to="/visitor/explore"
                className="btn btn-outline-success px-3"
                style={{ borderRadius: "12px", fontWeight: 500 }}
              >
                Explore
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/visitor/profile"
                className="btn text-white px-3"
                style={{
                  borderRadius: "12px",
                  background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                  fontWeight: 500,
                }}
              >
                {user.name?.split(" ")[0] || "Profile"}
              </Link>
            </li>

            {/* Dropdown Menu */}
            <li className="nav-item dropdown">
              <button
                className="btn btn-light dropdown-toggle d-flex align-items-center"
                style={{
                  borderRadius: "50%",
                  width: "42px",
                  height: "42px",
                  justifyContent: "center",
                }}
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <i className="bi bi-person-circle fs-5 text-success"></i>
              </button>
              <ul className="dropdown-menu dropdown-menu-end shadow-sm">
                <li>
                  <Link className="dropdown-item" to="/visitor/messages">
                    <i className="bi bi-chat-dots me-2 text-success"></i> Messages
                  </Link>
                </li>
                <li>
                  <Link className="dropdown-item" to="/visitor/schedule">
                    <i className="bi bi-calendar-event me-2 text-success"></i> My Schedule
                  </Link>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button
                    className="dropdown-item text-danger fw-semibold"
                    onClick={logout}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i> Logout
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

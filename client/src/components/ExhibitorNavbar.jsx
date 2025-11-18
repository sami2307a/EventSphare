import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ExhibitorNavbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: "Exhibitor" });

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/"); // go to landing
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
          to="/exhibitor"
          style={{ letterSpacing: "0.5px" }}
        >
          EventSphere
        </Link>

        {/* Toggler for mobile */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#exhibitorNavbar"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Content */}
        <div className="collapse navbar-collapse justify-content-end" id="exhibitorNavbar">
          <ul className="navbar-nav align-items-center gap-2">
            <li className="nav-item">
              <Link
                to="/exhibitor/available"
                className="btn btn-outline-success px-3"
                style={{ borderRadius: "12px", fontWeight: 500 }}
              >
                Browse Expos
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/exhibitor/my-expos"
                className="btn text-white px-3"
                style={{
                  borderRadius: "12px",
                  background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                  fontWeight: 500,
                }}
              >
                My Expos
              </Link>
            </li>

            {/* Dropdown */}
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
                  <span
                    className="dropdown-item-text fw-semibold text-success"
                    style={{ fontSize: "0.95rem" }}
                  >
                    {user.name?.split(" ")[0] || "Exhibitor"}
                  </span>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <Link className="dropdown-item" to="/exhibitor/booths">
                    <i className="bi bi-grid-3x3-gap me-2 text-success"></i> All Booths
                  </Link>
                </li>
                <li>
                  <Link className="dropdown-item" to="/exhibitor/profile">
                    <i className="bi bi-person-lines-fill me-2 text-success"></i> Profile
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

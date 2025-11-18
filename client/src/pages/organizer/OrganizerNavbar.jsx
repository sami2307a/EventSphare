// src/pages/organizer/OrganizerNavbar.jsx
import { useNavigate } from "react-router-dom";
import { FaUserCircle, FaBell, FaBars } from "react-icons/fa";
import { useState, useEffect } from "react";

export default function OrganizerNavbar({ toggleSidebar }) {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const navigate = useNavigate();
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = windowWidth < 768;

  return (
    <header
      style={{
        height: 70,
        background: "#fff",
        borderBottom: "1px solid rgba(0,0,0,0.06)",
        position: "sticky",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1500,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 20px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
        {isMobile && (
          <FaBars
            size={22}
            color="#27ae60"
            style={{ cursor: "pointer" }}
            onClick={toggleSidebar}
          />
        )}
        <h5 style={{ margin: 0, color: "#27ae60", fontWeight: 700 }}>
          Organizer Dashboard
        </h5>
        {!isMobile && <small style={{ color: "#7f8c8d" }}>/ Manage events</small>}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 10 : 20 }}>
        <FaBell
          size={20}
          style={{ cursor: "pointer", color: "#27ae60" }}
        />

        <div
          style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
          onClick={() => navigate("/organizer/profile")} // ✅ Navigate to profile
        >
          <FaUserCircle size={28} color="#27ae60" />
          {!isMobile && (
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 700, color: "#2c3e50" }}>
                {user?.name || "Organizer"}
              </div>
              <small style={{ color: "#7f8c8d" }}>{user?.email || ""}</small>
            </div>
          )}
        </div>

        <button
          onClick={logout}
          style={{
            padding: "6px 12px",
            background: "#27ae60",
            border: "none",
            borderRadius: 6,
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
            transition: "background 0.3s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#219150")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "#27ae60")}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

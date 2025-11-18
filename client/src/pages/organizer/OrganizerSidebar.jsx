// src/pages/organizer/OrganizerSidebar.jsx
import { Link, useLocation } from "react-router-dom";

export default function OrganizerSidebar({ isOpen, toggleSidebar }) {
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/organizer/dashboard", icon: "🏠" },
    { name: "Manage Expos", path: "/organizer/manage-expos", icon: "🎪" },
    { name: "Manage Exhibitors", path: "/organizer/exhibitors", icon: "🏢" },
    { name: "Manage Booths", path: "/organizer/booths", icon: "🧱" },
    { name: "Reports", path: "/organizer/reports", icon: "📊" },
    { name: "Profile", path: "/organizer/profile", icon: "👤" }, // ✅ Added Profile
  ];

  const windowWidth = window.innerWidth;
  const isMobile = windowWidth < 768;

  return (
    <aside
      style={{
        width: 260,
        minHeight: "100vh",
        position: "fixed",
        top: 0,
        left: isMobile ? (isOpen ? 0 : -260) : 0,
        background: "linear-gradient(180deg,#2e7d32,#56ab2f)",
        color: "#fff",
        paddingTop: 20,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        zIndex: 2000,
        transition: "left 0.3s",
      }}
    >
      <div className="text-center mb-4">
        <h5 className="fw-bold mb-1" style={{ color: "#fff" }}>
          EventSphere
        </h5>
        <small style={{ opacity: 0.9 }}>Organizer Panel</small>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 8, padding: "0 12px" }}>
        {navItems.map((it) => {
          const active = location.pathname.startsWith(it.path);
          return (
            <Link
              key={it.path}
              to={it.path}
              onClick={() => isMobile && toggleSidebar()} // close sidebar on mobile
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 15px",
                borderRadius: 8,
                textDecoration: "none",
                fontWeight: active ? 700 : 500,
                color: active ? "#27ae60" : "#fff",
                background: active ? "#fff" : "transparent",
                transition: "all 0.3s",
              }}
            >
              <span style={{ fontSize: 18 }}>{it.icon}</span>
              <span>{it.name}</span>
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: "15px 12px", textAlign: "center" }}>
        <small style={{ color: "#fff", marginBottom: 6, display: "block" }}>Need help?</small>
        <Link
          to="/organizer/support"
          className="btn btn-sm"
          style={{
            width: "100%",
            background: "#fff",
            color: "#27ae60",
            fontWeight: 600,
            borderRadius: 6,
          }}
        >
          Contact Support
        </Link>
      </div>
    </aside>
  );
}

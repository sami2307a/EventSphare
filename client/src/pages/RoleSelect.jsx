// src/pages/RoleSelect.js
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function RoleSelect() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [showPage, setShowPage] = useState(false);

  const roles = [
    { value: "visitor", label: "Visitor", icon: "🎟️" },
    { value: "exhibitor", label: "Exhibitor", icon: "🏢" },
    { value: "organizer", label: "Organizer", icon: "🧑‍💼" },
  ];

  useEffect(() => {
    const timer = setTimeout(() => setShowPage(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const handleContinue = () => {
    if (!selectedRole) {
      alert("Please choose a role first!");
      return;
    }
    navigate("/register", { state: { role: selectedRole } });
  };

  return (
    <div
      className="position-relative min-vh-100 vw-100 d-flex justify-content-center align-items-center"
      style={{
        overflow: "hidden",
        background: "linear-gradient(135deg,#56ab2f,#2e7d32)",
      }}
    >
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: 0,
        }}
      >
        <source src="/assets/register.mp4" type="video/mp4" />
      </video>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "rgba(0,0,0,0.45)",
          zIndex: 1,
        }}
      ></div>

      {/* Role Card */}
      <div
        className="card p-4 text-center"
        style={{
          maxWidth: "450px",
          width: "90%",
          borderRadius: "25px",
          background: "rgba(255,255,255,0.15)",
          backdropFilter: "blur(15px)",
          boxShadow: "0 15px 40px rgba(0,0,0,0.3)",
          color: "#fff",
          transform: showPage ? "translateX(0)" : "translateX(-100vw)",
          opacity: showPage ? 1 : 0,
          transition: "all 0.7s ease-out",
          zIndex: 2,
        }}
      >
        {/* Close button */}
          <button onClick={() => navigate("/")} style={{ position: "absolute", top: "15px", left: "15px", fontSize: "1.5rem", fontWeight: "bold", background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>×</button>
        <h2 className="fw-bold mb-3">Choose Your Role</h2>
        <p className="text-light mb-4">Select the role that best describes you.</p>

        <div className="d-flex flex-wrap justify-content-center gap-3 mb-4">
          {roles.map((r) => (
            <div
              key={r.value}
              onClick={() => setSelectedRole(r.value)}
              style={{
                width: "130px",
                height: "130px",
                borderRadius: "20px",
                background:
                  selectedRole === r.value
                    ? "linear-gradient(135deg,#a8e063,#56ab2f)"
                    : "rgba(255,255,255,0.15)",
                backdropFilter: "blur(10px)",
                boxShadow:
                  selectedRole === r.value
                    ? "0 0 20px rgba(168,224,99,0.6)"
                    : "0 0 10px rgba(0,0,0,0.2)",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
            >
              <div style={{ fontSize: "2rem" }}>{r.icon}</div>
              <div style={{ fontWeight: "600", marginTop: "8px" }}>{r.label}</div>
            </div>
          ))}
        </div>

        <button
          className="btn btn-lg text-white w-100"
          onClick={handleContinue}
          style={{
            borderRadius: "12px",
            background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
            fontWeight: "600",
          }}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}

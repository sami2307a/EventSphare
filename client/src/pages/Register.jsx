// src/pages/Register.js
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPage, setShowPage] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Basic fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Role pre-filled from RoleSelect screen
  const [role, setRole] = useState("visitor");

  useEffect(() => {
    if (location.state?.role) setRole(location.state.role);
    const timer = setTimeout(() => setShowPage(true), 400);
    return () => clearTimeout(timer);
  }, [location.state]);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await API.post("/users/register", { name, email, password, role });
      alert(`🎉 Registered successfully as ${role.toUpperCase()}!`);
      navigate("/login");
    } catch (err) {
      console.error(err);
      alert("Registration failed. Please try again!");
    }
  };

  return (
    <div
      className="position-relative min-vh-100 vw-100"
      style={{
        overflow: "hidden",
        background: "linear-gradient(135deg,#56ab2f,#2e7d32)",
      }}
    >
      {/* Background video */}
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

      {/* Overlay */}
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

      {/* Card */}
      <div
        className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
        style={{
          transition: "all 0.7s ease-out",
          transform: showPage ? "translateY(0)" : "translateY(80px)",
          opacity: showPage ? 1 : 0,
          zIndex: 2,
        }}
      >
        <div
          className="card p-4 w-100"
          style={{
            maxWidth: "450px",
            borderRadius: "25px",
            background: "rgba(255,255,255,0.15)",
            backdropFilter: "blur(15px)",
            boxShadow: "0 15px 40px rgba(0,0,0,0.3)",
            color: "#fff",
            position: "relative",
          }}
        >
          {/* Close button */}
          <button onClick={() => navigate("/")} style={{ position: "absolute", top: "15px", left: "15px", fontSize: "1.5rem", fontWeight: "bold", background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>×</button>

          <div className="text-center mb-4 mt-3">
            <h2 className="fw-bold">Register as {role.toUpperCase()}</h2>
            <p style={{ color: "#e0e0e0" }}>
              Fill your details to join EventsPhare as a {role}.
            </p>
          </div>

          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="form-control form-control-lg mb-3"
              style={{
                borderRadius: "12px",
                background: "rgba(255,255,255,0.2)",
                border: "none",
                color: "#fff",
              }}
            />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="form-control form-control-lg mb-3"
              style={{
                borderRadius: "12px",
                background: "rgba(255,255,255,0.2)",
                border: "none",
                color: "#fff",
              }}
            />
            <div className="position-relative mb-3">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="form-control form-control-lg"
                style={{
                  borderRadius: "12px",
                  background: "rgba(255,255,255,0.2)",
                  border: "none",
                  color: "#fff",
                }}
              />
              
            </div>

            <button
              type="submit"
              className="btn btn-lg w-100 text-white"
              style={{
                borderRadius: "12px",
                background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                fontWeight: "600",
              }}
            >
              Register
            </button>
          </form>

          <div className="text-center mt-4">
            <p style={{ color: "#e0e0e0" }}>
              Already have an account?{" "}
              <span
                onClick={() => navigate("/login")}
                style={{ color: "#a8e063", cursor: "pointer", fontWeight: "600" }}
              >
                Login
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

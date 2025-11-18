import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // Eye toggle
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [showPage, setShowPage] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setShowPage(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/users/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      alert(`Welcome back, ${res.data.user.name}!`);
      const role = res.data.user.role;
      switch (role) {
        case "organizer":
          navigate("/organizer/dashboard");
          break;
        case "exhibitor":
          navigate("/exhibitor");
          break;
        case "visitor":
          navigate("/visitor");
          break;
        default:
          navigate("/");
      }
    } catch (err) {
      console.error(err);
      alert("Invalid email or password!");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      if (step === 1) {
        const res = await API.post("/users/check-email", { email: resetEmail });
        if (res.data.exists) setStep(2);
        else alert("Email not found!");
      } else if (step === 2) {
        await API.put("/users/reset-password", { email: resetEmail, newPassword });
        alert("Password reset successful! Please login with new password.");
        setShowReset(false);
        setStep(1);
        setResetEmail("");
        setNewPassword("");
      }
    } catch (err) {
      console.error(err);
      alert("Error resetting password!");
    }
  };

  return (
    <div className="position-relative min-vh-100 vw-100" style={{ overflow: "hidden" }}>
      {/* Video Background */}
      <video
        autoPlay loop muted playsInline
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 0 }}
      >
        <source src="/assets/login.mp4" type="video/mp4" />
      </video>
      <div style={{ position: "absolute", top:0, left:0, width:"100%", height:"100%", background: "rgba(0,0,0,0.45)", zIndex: 1 }}></div>

      {/* Slide-in Login Card */}
      <div
  className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
  style={{
    transition: "all 0.7s ease-out",
    transform: showPage ? "translateX(0)" : "translateX(-100vw)",
    opacity: showPage ? 1 : 0,
    zIndex: 2
  }}
>
        <div className="card p-5 w-100" style={{ maxWidth: "450px", borderRadius: "25px", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(15px)", boxShadow: "0 15px 40px rgba(0,0,0,0.3)", color: "#fff" }}>
          {/* Close button */}
          <button onClick={() => navigate("/")} style={{ position: "absolute", top: "15px", left: "15px", fontSize: "1.5rem", fontWeight: "bold", background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>×</button>

          <div className="text-center mb-4">
            <h2 className="fw-bold" style={{ color: "#fff", textShadow: "1px 1px 6px rgba(0,0,0,0.6)" }}>Welcome to EventsPhare</h2>
            <p className="mb-0" style={{ color: "#e0e0e0" }}>Login to explore expos and connect with opportunities.</p>
          </div>

          <form onSubmit={handleLogin}>
            <input type="email" className="form-control form-control-lg mb-3" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ borderRadius: "12px", padding: "12px", background: "rgba(255,255,255,0.2)", border: "none", color: "#fff" }} />

            {/* Password with Eye */}
            <div className="mb-3 position-relative">
              <input type={showPassword ? "text" : "password"} className="form-control form-control-lg" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ borderRadius: "12px", padding: "12px 40px 12px 12px", background: "rgba(255,255,255,0.2)", border: "none", color: "#fff" }} />
              
            </div>

            <div className="d-flex justify-content-end mb-4">
              <button type="button" className="btn btn-link text-white p-0" style={{ textDecoration: "underline" }} onClick={() => setShowReset(true)}>Forgot Password?</button>
            </div>

            <button type="submit" className="btn w-100 btn-lg shadow-sm text-white" style={{ borderRadius: "12px", background: "linear-gradient(90deg,#2e7d32,#56ab2f)", fontWeight: "600", transition: "0.3s" }}>Login</button>
          </form>

          <div className="text-center mt-4">
            <p style={{ color: "#e0e0e0" }}>Don’t have an account? <Link to="/roleselect" className="fw-semibold" style={{ color: "#a8e063" }}>Register Now</Link></p>
          </div>
        </div>
      </div>

      {/* Forgot Password Card */}
      {showReset && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1000 }}>
          <div className="card p-4 w-100" style={{ maxWidth: "400px", borderRadius: "25px", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(15px)", boxShadow: "0 15px 40px rgba(0,0,0,0.3)", color: "#fff", position: "relative" }}>
            <button onClick={() => { setShowReset(false); setStep(1); setResetEmail(""); setNewPassword(""); }} style={{ position: "absolute", top: "15px", left: "15px", fontSize: "1.5rem", fontWeight: "bold", background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>×</button>

            <h4 className="text-center mb-3 fw-bold">Reset Password</h4>
            <form onSubmit={handleResetPassword}>
              {step === 1 && (
                <input type="email" className="form-control form-control-lg mb-3" placeholder="Enter registered email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required style={{ borderRadius: "12px", padding: "12px", background: "rgba(255,255,255,0.2)", border: "none", color: "#fff" }} />
              )}
              {step === 2 && (
                <div className="position-relative mb-3">
                  <input type="password" className="form-control form-control-lg" placeholder="Enter new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required style={{ borderRadius: "12px", padding: "12px 40px 12px 12px", background: "rgba(255,255,255,0.2)", border: "none", color: "#fff" }} />
                 
                </div>
              )}
              <div className="d-flex justify-content-between">
                <button type="button" className="btn btn-outline-light" onClick={() => { setShowReset(false); setStep(1); setResetEmail(""); setNewPassword(""); }}>Cancel</button>
                <button type="submit" className="btn btn-success">{step === 1 ? "Next" : "Reset Password"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

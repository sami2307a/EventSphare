import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";

export default function ExhibitorDashboard() {
  const [availableExpos, setAvailableExpos] = useState([]);
  const [myExpos, setMyExpos] = useState([]);
  const [pendingExpos, setPendingExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user")) || { name: "Exhibitor" };

  useEffect(() => {
    fetchExpos();
  }, []);

  const fetchExpos = async () => {
    try {
      const token = localStorage.getItem("token");
      const [available, my, pending] = await Promise.all([
        API.get("/exhibitor/available-expos", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/exhibitor/my-expos", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/exhibitor/pending-expos", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setAvailableExpos(available.data);
      setMyExpos(my.data);
      setPendingExpos(pending.data);
    } catch (err) {
      console.error("Error fetching expos:", err);
    } finally {
      setLoading(false);
    }
  };

  const joinExpo = async (expoId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("Please log in first.");
      await API.post(`/exhibitor/apply/${expoId}`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchExpos();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to join expo.");
    }
  };

  const renderExpoCard = (expo, status) => {
    const isJoined = myExpos.some((x) => x._id === expo._id);
    const isPending = pendingExpos.some((x) => x._id === expo._id);

    let buttonLabel = "Join Expo";
    let buttonDisabled = false;
    let buttonStyle = { background: "linear-gradient(90deg,#2e7d32,#56ab2f)", color: "#fff" };

    if (isJoined) {
      buttonLabel = "Joined";
      buttonDisabled = true;
      buttonStyle = { background: "#e0e0e0", color: "#555" };
    } else if (isPending) {
      buttonLabel = "Pending";
      buttonDisabled = true;
      buttonStyle = { background: "orange", color: "#fff" };
    }

    return (
      <div key={expo._id} className="col-lg-3 col-md-4 col-sm-6 mb-4">
        <div
          className="card border-0 shadow-lg h-100 position-relative"
          style={{ borderRadius: "18px", overflow: "hidden", transition: "all 0.3s ease" }}
          onMouseOver={(e) => (e.currentTarget.style.transform = "translateY(-6px)")}
          onMouseOut={(e) => (e.currentTarget.style.transform = "translateY(0)")}
        >
          <img
            src={
              expo.image
                ? expo.image.startsWith("http")
                  ? expo.image
                  : `http://localhost:5000/uploads/${expo.image}`
                : "https://via.placeholder.com/400x250?text=Expo+Image"
            }
            alt={expo.title}
            className="card-img-top"
            style={{ height: "220px", objectFit: "cover" }}
          />
          <div className="card-body d-flex flex-column justify-content-between">
            <div>
              <h5 className="fw-bold text-success">{expo.title}</h5>
              <p className="text-muted small">{expo.description?.slice(0, 90) || "No description"}...</p>
            </div>
            {status === "available" && (
              <button
                onClick={() => joinExpo(expo._id)}
                className="btn btn-sm mt-2"
                style={{ borderRadius: "10px", fontWeight: 500, ...buttonStyle }}
                disabled={buttonDisabled}
              >
                {buttonLabel}
              </button>
            )}
            {status === "my" && (
              <Link
                to={`/exhibitor/expo/${expo._id}/managebooth`}
                className="btn btn-success btn-sm mt-2"
                style={{ borderRadius: "10px", background: "linear-gradient(90deg,#2e7d32,#56ab2f)" }}
              >
                Manage Booth
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-light min-vh-100 overflow-hidden">

      {/* Hero Section with 3 Stats Cards */}
      <section className="position-relative text-center text-light d-flex justify-content-center align-items-center" style={{ minHeight: "100vh", width: "100vw" }}>
        <video
          autoPlay
          loop
          muted
          playsInline
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }}
        >
          <source src="/assets/visitorhome.mp4" type="video/mp4" />
        </video>
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)" }} />

        {/* Hero Content */}
        <div className="position-relative z-10 w-100">
          <div className="p-5 rounded-4 shadow-lg text-center animate__animated animate__fadeInUp" style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", width: "90%", maxWidth: "750px", color: "#fff", margin: "0 auto" }}>
            <h1 className="fw-bold mb-3" style={{ fontSize: "3rem", textShadow: "2px 2px 10px rgba(0,0,0,0.4)" }}>
              Welcome, {user.name} 👋
            </h1>
            <p className="lead mb-4">Manage expos, booths, and opportunities — all in one place.</p>
            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <Link
                to="/exhibitor/my-expos"
                className="btn btn-lg text-white shadow-sm"
                style={{ borderRadius: "14px", padding: "12px 35px", background: "linear-gradient(90deg,#2e7d32,#56ab2f)", fontWeight: 600 }}
              >
                My Expos
              </Link>
              <Link
                to="/exhibitor/profile"
                className="btn btn-outline-light btn-lg"
                style={{ borderRadius: "14px", padding: "12px 35px", fontWeight: 500 }}
              >
                My Profile
              </Link>
            </div>
          </div>

         {/* 5 Stats Cards inside Hero */}
<div className="d-flex justify-content-center gap-4 mt-5 flex-wrap">
  <div className="card shadow-lg p-4 text-center" style={{ borderRadius: "16px", width: "180px", background: "rgba(255,255,255,0.2)" }}>
    <h2 className="fw-bold text-white">{availableExpos.length}</h2>
    <p className="text-white mb-0">Available Expos</p>
  </div>
  <div className="card shadow-lg p-4 text-center" style={{ borderRadius: "16px", width: "180px", background: "rgba(255,255,255,0.2)" }}>
    <h2 className="fw-bold text-white">{pendingExpos.length}</h2>
    <p className="text-white mb-0">Pending Applications</p>
  </div>
  <div className="card shadow-lg p-4 text-center" style={{ borderRadius: "16px", width: "180px", background: "rgba(255,255,255,0.2)" }}>
    <h2 className="fw-bold text-white">{myExpos.length}</h2>
    <p className="text-white mb-0">Approved Applications</p>
  </div>
  <div className="card shadow-lg p-4 text-center" style={{ borderRadius: "16px", width: "180px", background: "rgba(255,255,255,0.2)" }}>
    <h2 className="fw-bold text-white">{availableExpos.length - myExpos.length - pendingExpos.length}</h2>
    <p className="text-white mb-0">New Expos</p>
  </div>
</div>
</div>
</section>

      {/* Quick Actions */}
      <section className="py-5" style={{ background: "#f6fff6" }}>
        <div className="container text-center">
          <h3 className="fw-bold text-success mb-4" style={{ fontSize: "2rem" }}>
            Quick Actions
          </h3>
          <div className="d-flex justify-content-center flex-wrap gap-4">
            {[
              { label: "Browse Expos", link: "/exhibitor/available", type: "filled" },
              { label: "Manage Booths", link: "/exhibitor/booths", type: "outline-success" },
              { label: "Edit Profile", link: "/exhibitor/profile", type: "outline-secondary" },
            ].map((btn, i) => (
              <Link
                key={i}
                to={btn.link}
                className={`btn btn-lg shadow-sm ${
                  btn.type === "filled" ? "btn-success" : `btn-${btn.type}`
                }`}
                style={{
                  borderRadius: "16px",
                  minWidth: "180px",
                  padding: "14px 30px",
                  fontWeight: 600,
                  transition: "all 0.3s ease",
                }}
                onMouseOver={(e) => (e.currentTarget.style.transform = "translateY(-3px)")}
                onMouseOut={(e) => (e.currentTarget.style.transform = "translateY(0)")}
              >
                {btn.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Available Expos */}
<section className="py-5" style={{ background: "linear-gradient(135deg, #f0f7f3ff, #edfaa3ff)" }}>
  <div className="container">
    <h3 className="fw-bold text-dark mb-5 text-center" style={{ fontSize: "2.25rem" }}>
      Available Expos
    </h3>
    <div className="row justify-content-center g-4">
      {loading ? (
        <p className="text-center text-dark fs-5">Loading expos...</p>
      ) : availableExpos.length ? (
        availableExpos.map((expo) => (
          <div key={expo._id} className="col-lg-4 col-md-6">
            <div
              className="card shadow-lg h-100 border-0 hover-scale"
              style={{ borderRadius: "20px", overflow: "hidden", transition: "all 0.3s ease" }}
            >
              <img
                src={
                  expo.image
                    ? expo.image.startsWith("http")
                      ? expo.image
                      : `http://localhost:5000/uploads/${expo.image}`
                    : "https://via.placeholder.com/400x250?text=Expo+Image"
                }
                className="card-img-top"
                alt={expo.title}
                style={{ height: "220px", objectFit: "cover", filter: "brightness(0.9)" }}
              />
              <div className="card-body d-flex flex-column justify-content-between">
                <div>
                  <h5 className="fw-bold text-success">{expo.title}</h5>
                  <p className="text-muted small">{expo.description?.slice(0, 100) || "No description"}...</p>
                </div>
                <div className="d-flex gap-2 mt-3">
                  <Link
                    to={`/exhibitor/expo/${expo._id}`}
                    className="btn btn-outline-success w-50"
                    style={{ borderRadius: "12px", fontWeight: 600 }}
                  >
                    View Details
                  </Link>
                  <button
                    onClick={() => joinExpo(expo._id)}
                    className="btn btn-success w-50"
                    style={{
                      borderRadius: "12px",
                      fontWeight: 600,
                      background: "linear-gradient(90deg, #2e7d32, #56ab2f)",
                    }}
                    disabled={myExpos.some((x) => x._id === expo._id) || pendingExpos.some((x) => x._id === expo._id)}
                  >
                    {myExpos.some((x) => x._id === expo._id)
                      ? "Joined"
                      : pendingExpos.some((x) => x._id === expo._id)
                      ? "Pending"
                      : "Join Expo"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))
      ) : (
        <p className="text-center text-dark fs-5">No expos are currently available.</p>
      )}
    </div>
  </div>
</section>


{/* About Section */}
<section className="py-5" style={{ background: "#e8f5e9" }}>
  <div className="container">
    <div className="row align-items-center">
      
      {/* Image */}
      <div className="col-lg-6 mb-4 mb-lg-0 text-center">
        <img
          src="https://images.unsplash.com/photo-1593642532973-d31b6557fa68?auto=format&fit=crop&w=700&q=80"
          alt="About EventSphere"
          className="img-fluid rounded shadow-lg"
          style={{ maxHeight: "300px", objectFit: "cover" }}
        />
      </div>

      {/* Text */}
      <div className="col-lg-6 text-center text-lg-start">
        <h3 className="fw-bold text-success mb-4">About Us</h3>
        <p className="text-muted mb-3" style={{ fontSize: "1.1rem", lineHeight: "1.6" }}>
          EventSphere empowers exhibitors to connect, showcase, and grow globally. Simplify expo
          management, streamline booth operations, and maximize your impact at every event.
        </p>
        <p className="text-success fw-semibold">
          Join us and take your exhibitions to the next level! 🌱
        </p>
      </div>

    </div>
  </div>
</section>

      

      {/* Contact */}
      <section className="py-5 bg-white">
        <div className="container">
          <h3 className="fw-bold text-success mb-4 text-center">Contact Us</h3>
          <div className="row justify-content-center">
            <div className="col-md-6">
              <form>
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input type="text" className="form-control" required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Message</label>
                  <textarea className="form-control" rows="4" required></textarea>
                </div>
                <button type="submit" className="btn btn-success w-100">
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>


      {/* 🌟 Testimonials Section */}
<section
  className="py-5"
  style={{
    background: "linear-gradient(135deg, #e0f7fa, #e9faadff)",
    overflow: "hidden",
  }}
>
  <div className="container text-center">
    {/* Header */}
    <h3
      className="fw-bold text-success mb-5"
      style={{
        fontSize: "2.3rem",
        letterSpacing: "0.5px",
      }}
    >
      What Our Exhibitors Say
    </h3>

    {/* Testimonials Grid */}
    <div className="row justify-content-center g-4">
      {[
        {
          name: "Alice Johnson",
          role: "Exhibitor",
          feedback:
            "EventSphere made our exhibition seamless and engaging. The best platform for showcasing products!",
        },
        {
          name: "Bob Smith",
          role: "Event Organizer",
          feedback:
            "Fantastic experience! Managing my expo was never this easy before — smooth and professional.",
        },
        {
          name: "Charlie Lee",
          role: "Visitor",
          feedback:
            "Loved the experience! Registration and booth browsing were effortless. Highly recommended.",
        },
      ].map((item, idx) => (
        <div key={idx} className="col-lg-4 col-md-6">
          <div
            className="card border-0 shadow-lg h-100 p-4 testimonial-card"
            style={{
              borderRadius: "22px",
              background: "linear-gradient(145deg, #ffffff, #f0f9f9)",
              transition: "transform 0.35s ease, box-shadow 0.35s ease",
            }}
          >
            <p className="text-muted fst-italic mb-4">
              “{item.feedback}”
            </p>
            <div className="d-flex align-items-center justify-content-center flex-column">
              <div
                className="rounded-circle mb-3"
                style={{
                  width: "70px",
                  height: "70px",
                  background: "linear-gradient(135deg, #2e7d32, #56ab2f)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "1.5rem",
                  boxShadow: "0 6px 14px rgba(0,0,0,0.1)",
                }}
              >
                {item.name.charAt(0)}
              </div>
              <h6 className="fw-bold mb-1">{item.name}</h6>
              <small className="text-success">{item.role}</small>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>

{/* 🧩 Optional CSS (add in your main CSS or App.css) */}
<style>
{`
  .testimonial-card:hover {
    transform: translateY(-8px) scale(1.03);
    box-shadow: 0 8px 20px rgba(0,0,0,0.15);
  }

  @media (max-width: 768px) {
    .testimonial-card {
      padding: 1.5rem !important;
    }
  }
`}
</style>


      {/* Footer */}
      <footer
        className="text-dark text-center py-4 mt-5"
        style={{
          background: "linear-gradient(135deg, #e8f5e9, #f1fff0)",
          borderTop: "3px solid #56ab2f",
          boxShadow: "0 -2px 12px rgba(0,0,0,0.1)",
        }}
      >
        <div className="container">
          <p className="mb-1 fw-semibold">
            © {new Date().getFullYear()} <strong style={{ color: "#2e7d32" }}>EventSphere</strong> | All
            Rights Reserved
          </p>
          <small style={{ color: "#388e3c" }}>
            Empowering exhibitors through innovation and opportunity 🌱
          </small>
        </div>
      </footer>
    </div>
  );
}

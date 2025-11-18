import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import ExhibitorNavbar from "../../components/ExhibitorNavbar";

export default function AvailableExpos() {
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

  const renderExpoCard = (expo) => {
    const isJoined = myExpos.some((x) => x._id === expo._id);
    const isPending = pendingExpos.some((x) => x._id === expo._id);

    let buttonLabel = "Register Now";
    let buttonDisabled = false;
    let buttonStyle = { background: "linear-gradient(90deg,#2e7d32,#56ab2f)", color: "#fff" };

    if (isJoined) {
      buttonLabel = "Joined";
      buttonDisabled = true;
      buttonStyle = { background: "#d4edda", color: "#155724", border: "1px solid #c3e6cb" };
    } else if (isPending) {
      buttonLabel = "Pending";
      buttonDisabled = true;
      buttonStyle = { background: "#fff3cd", color: "#856404", border: "1px solid #ffeeba" };
    }

    return (
      <div key={expo._id} className="col-lg-4 col-md-6 mb-4">
        <div className="card border-0 shadow-lg h-100" style={{ borderRadius: "16px", overflow: "hidden" }}>
          <img
            src={
              expo.image
                ? expo.image.startsWith("http")
                  ? expo.image
                  : `http://localhost:5000/uploads/${expo.image}`
                : "https://via.placeholder.com/400x200?text=Expo"
            }
            alt={expo.title}
            className="card-img-top"
            style={{
              height: "200px",
              objectFit: "cover",
              borderTopLeftRadius: "16px",
              borderTopRightRadius: "16px",
            }}
          />
          <div className="card-body">
            <h5 className="fw-bold text-success">{expo.title}</h5>
            <p className="text-muted small mb-1">📍 {expo.location || "Location not specified"}</p>
            <p className="text-muted small">📅 {expo.date ? expo.date.slice(0, 10) : "No date"}</p>
            <p className="text-truncate">{expo.description || "No description available."}</p>
          </div>
          <div className="card-footer bg-transparent border-0 d-flex justify-content-around">
            <button
              onClick={() => joinExpo(expo._id)}
              className="btn btn-sm rounded-pill px-3"
              disabled={buttonDisabled}
              style={buttonStyle}
            >
              {buttonLabel}
            </button>
            <Link
              to={`/exhibitor/expo/${expo._id}`}
              className="btn btn-outline-success btn-sm rounded-pill px-3"
              style={{ fontWeight: 500 }}
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-light min-vh-100">

      {/* Hero / Full-Width Video Section */}
      <section
        className="position-relative text-center d-flex align-items-center justify-content-center"
        style={{ width: "100vw", height: "60vh", overflow: "hidden", zIndex: 3 }}
      >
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
            zIndex: -1,
            filter: "brightness(50%)",
          }}
        >
          <source src="https://www.w3schools.com/howto/rain.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        <div className="text-center text-light px-3" style={{ maxWidth: "900px" }}>
          <h1 className="display-4 fw-bold mb-3">Welcome, {user.name} 👋</h1>
          <p className="lead mb-4">
            Browse available expos, manage your participation, and explore new opportunities.
          </p>
          <Link
            to="/exhibitor/my-expos"
            className="btn btn-success btn-lg rounded-pill px-5 shadow"
            style={{ background: "linear-gradient(90deg,#2e7d32,#56ab2f)" }}
          >
            My Registered Expos
          </Link>
        </div>
      </section>

      {/* Available Expos */}
      <section className="py-5">
        <div className="container">
          <h3 className="fw-bold text-success mb-4 text-center">Available Expos</h3>
          <div className="row">
            {loading ? (
              <p className="text-center text-muted">Loading expos...</p>
            ) : availableExpos.length ? (
              availableExpos.map((expo) => renderExpoCard(expo))
            ) : (
              <p className="text-center text-muted">No expos are currently available.</p>
            )}
          </div>
        </div>
      </section>

      {/* Pending Expos */}
      <section className="py-5 bg-light">
        <div className="container">
          <h3 className="fw-bold text-warning mb-4 text-center">Pending Applications</h3>
          <div className="row">
            {loading ? (
              <p className="text-center text-muted">Loading pending expos...</p>
            ) : pendingExpos.length ? (
              pendingExpos.map((expo) => renderExpoCard(expo))
            ) : (
              <p className="text-center text-muted">No pending applications.</p>
            )}
          </div>
        </div>
      </section>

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

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import ExhibitorNavbar from "../../components/ExhibitorNavbar";

export default function MyExpos() {
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyExpos();
  }, []);

  const fetchMyExpos = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please log in first.");
        setLoading(false);
        return;
      }

      const res = await API.get("/exhibitor/my-expos", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExpos(res.data);
      setError("");
    } catch (err) {
      console.error("Error fetching expos:", err);
      setError("Failed to load expos. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderExpoCard = (expo) => (
    <div key={expo._id} className="col-md-4 col-sm-6">
      <div
        className="card border-0 shadow-lg h-100 hover-shadow transition-all"
        style={{
          borderRadius: "20px",
          overflow: "hidden",
          transition: "transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out",
        }}
      >
        <img
          src={
            expo.image
              ? expo.image.startsWith("http")
                ? expo.image
                : `http://localhost:5000/uploads/${expo.image}`
              : "https://via.placeholder.com/400x220?text=Expo"
          }
          alt={expo.title}
          className="card-img-top"
          style={{ height: "200px", objectFit: "cover" }}
        />
        <div className="card-body">
          <h5 className="fw-bold text-success">{expo.title}</h5>
          <p className="text-muted small mb-1">📍 {expo.location || "Location not specified"}</p>
          <p className="text-muted small mb-2">📅 {expo.date ? expo.date.slice(0, 10) : "No date"}</p>
          <p className="text-secondary" style={{ maxHeight: "50px", overflow: "hidden", textOverflow: "ellipsis" }}>
            {expo.description || "No description available."}
          </p>
        </div>
        <div className="card-footer bg-transparent border-0 pb-3 d-flex justify-content-between px-3">
          <Link
            to={`/exhibitor/expo/${expo._id}`}
            className="btn btn-outline-success btn-sm rounded-pill px-3"
          >
            View Details
          </Link>
          <Link
            to={`/exhibitor/expo/${expo._id}/managebooth`}
            className="btn btn-success btn-sm rounded-pill px-3"
            style={{ background: "linear-gradient(90deg,#2e7d32,#56ab2f)" }}
          >
            Add Booth
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-light min-vh-100">
      {/* Hero / Full-Width Video Section */}
      <section
        className="position-relative text-center d-flex align-items-center justify-content-center"
        style={{ width: "100vw", height: "60vh", overflow: "hidden" ,zIndex : 3 }}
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
        </video>

        <div className="text-center text-light px-3" style={{ maxWidth: "900px" }}>
          <h1 className="display-4 fw-bold mb-3">My Registered Expos</h1>
          <p className="lead mb-4">Explore, manage, and track all your registered expos in one place.</p>
        </div>
      </section>

      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
          <div>
            <h3 className="fw-bold text-success mb-1">Your Expos</h3>
            <p className="text-muted mb-0">Manage booth details and view expo info</p>
          </div>

          <Link
            to="/exhibitor/available"
            className="btn btn-success rounded-pill px-4 mt-3 mt-md-0"
            style={{ background: "linear-gradient(90deg,#2e7d32,#56ab2f)", fontWeight: 600 }}
          >
            + Register for Expo
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status"></div>
            <p className="text-muted mt-3">Loading your expos...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="alert alert-danger text-center shadow-sm rounded-3">{error}</div>
        )}

        {/* Empty State */}
        {!loading && !error && expos.length === 0 && (
          <div className="text-center py-5">
            <img
              src="https://cdn-icons-png.flaticon.com/512/4076/4076505.png"
              alt="No expos"
              width="130"
              className="mb-3"
            />
            <h5 className="text-muted fw-semibold">No expos found</h5>
            <p className="text-muted mb-4">You haven’t registered for any expos yet.</p>
            <Link
              to="/exhibitor/available"
              className="btn btn-success px-4"
              style={{ background: "linear-gradient(90deg,#2e7d32,#56ab2f)" }}
            >
              Browse Available Expos
            </Link>
          </div>
        )}

        {/* Expo Cards */}
        {!loading && !error && expos.length > 0 && (
          <div className="row g-4 mt-3">
            {expos.map(renderExpoCard)}
          </div>
        )}
      </div>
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

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../../api/axios";
import ExhibitorNavbar from "../../components/ExhibitorNavbar";

export default function ExhibitorExpoDetail() {
  const { id } = useParams();
  const [expo, setExpo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [myExpos, setMyExpos] = useState([]);
  const [pendingExpos, setPendingExpos] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchData();
    fetchFeedbacks();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      if (!token) throw new Error("User not logged in.");

      const [expoRes, myRes, pendingRes] = await Promise.all([
        API.get(`/exhibitor/expo/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/exhibitor/my-expos", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/exhibitor/pending-expos", { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      setExpo(expoRes.data);
      setMyExpos(myRes.data);
      setPendingExpos(pendingRes.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || "Failed to load expo.");
    } finally {
      setLoading(false);
    }
  };

  const fetchFeedbacks = async () => {
    try {
      const res = await API.get(`/feedback/${id}`);
      setFeedbacks(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const joinExpo = async () => {
    try {
      if (!token) return alert("Please log in first.");
      await API.post(`/exhibitor/apply/${id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchData(); // refresh status
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to apply.");
    }
  };

  if (loading) return <p className="text-center mt-5">Loading...</p>;
  if (error) return <p className="text-center mt-5 text-danger">{error}</p>;
  if (!expo) return <p className="text-center mt-5">Expo not found.</p>;

  const isJoined = myExpos.some((x) => x._id === expo._id);
  const isPending = pendingExpos.some((x) => x._id === expo._id);

  let buttonLabel = "Apply / Join";
  let buttonDisabled = false;
  let buttonStyle = { background: "linear-gradient(90deg,#2e7d32,#56ab2f)", color: "#fff" };

  if (isJoined) {
    buttonLabel = "Approved";
    buttonDisabled = true;
    buttonStyle = { background: "#d4edda", color: "#155724", border: "1px solid #c3e6cb" };
  } else if (isPending) {
    buttonLabel = "Pending";
    buttonDisabled = true;
    buttonStyle = { background: "#fff3cd", color: "#856404", border: "1px solid #ffeeba" };
  }

  return (
    <div className="bg-light min-vh-100" style={{ overflowX: "hidden" }}>

      {/* Hero Section */}
      <section
        className="position-relative d-flex flex-column justify-content-center align-items-center text-center text-light"
        style={{ minHeight: "70vh", width: "100vw" }}
      >
        {expo.image && (
          <img
            src={expo.image.startsWith("http") ? expo.image : `http://localhost:5000/uploads/${expo.image}`}
            alt={expo.title || "Expo Image"}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100%",
              objectFit: "cover",
              filter: "brightness(0.6)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.7))",
            zIndex: -1,
          }}
        />
        <div
          className="p-5 rounded-4 shadow-lg text-center animate__animated animate__fadeInUp"
          style={{
            background: "rgba(255,255,255,0.1)",
            backdropFilter: "blur(15px)",
            width: "90%",
            maxWidth: "700px",
            color: "#fff",
          }}
        >
          <h1 className="fw-bold mb-3" style={{ textShadow: "2px 2px 8px rgba(0,0,0,0.5)" }}>
            {expo.title}
          </h1>
          <p className="lead mb-4" style={{ textShadow: "1px 1px 5px rgba(0,0,0,0.4)" }}>
            {expo.description || "No description available."}
          </p>
          <button
            className="btn btn-lg rounded-pill px-5 shadow"
            style={{ fontWeight: 600, ...buttonStyle, transition: "all 0.3s ease" }}
            onClick={joinExpo}
            disabled={buttonDisabled}
          >
            {buttonLabel}
          </button>
        </div>
      </section>

      {/* Expo Details */}
      <section className="py-5" style={{ background: "#f6fff6" }}>
        <div className="container">
          <div
            className="card shadow-lg rounded-4 p-4 mx-auto"
            style={{ maxWidth: "800px", borderLeft: "6px solid #2e7d32" }}
          >
            <h3 className="fw-bold mb-3 text-success">Expo Details</h3>
            <p><strong>Date:</strong> {expo.date || "Not specified"}</p>
            <p><strong>Location:</strong> {expo.location || "Not specified"}</p>
            <p><strong>Organizer:</strong> {expo.organizerName || "—"}</p>
            <p><strong>Category:</strong> {expo.category || "—"}</p>
            <p><strong>Theme:</strong> {expo.theme || "—"}</p>
          </div>
        </div>
      </section>

      {/* Feedbacks (Just show) */}
      <section className="py-5">
        <div className="container">
          <div
            className="card shadow-lg rounded-4 p-4 mx-auto"
            style={{ maxWidth: "800px", borderLeft: "6px solid #2e7d32" }}
          >
            <h3 className="fw-bold mb-3 text-success">Visitor Feedbacks</h3>
            {feedbacks.length > 0 ? (
              feedbacks.map((f, i) => (
                <div key={i} className="mb-3 p-3 border rounded">
                  <strong>{f.userId.name} ({f.userId.email})</strong>
                  <p className="mb-0">{f.feedback}</p>
                  <small className="text-muted">{new Date(f.createdAt).toLocaleString()}</small>
                </div>
              ))
            ) : (
              <p className="text-muted">No feedbacks yet.</p>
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

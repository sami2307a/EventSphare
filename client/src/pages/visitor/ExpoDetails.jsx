import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../../api/axios";
import VisitorNavbar from "./VisitorNavbar";
import Footer from "../../components/Footer";
import jsPDF from "jspdf";
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaBuilding,
  FaTag,
  FaInfoCircle,
  FaUsers,
} from "react-icons/fa";

export default function ExpoDetails() {
  const { id } = useParams();
  const [expo, setExpo] = useState(null);
  const [registered, setRegistered] = useState(false);
  const [booths, setBooths] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [feedbacks, setFeedbacks] = useState([]);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const user =
    JSON.parse(localStorage.getItem("user")) || {
      name: "Visitor",
      email: "",
      id: "",
    };

  useEffect(() => {
    fetchExpo();
    fetchBooths();
    fetchFeedbacks();
  }, [id]);

  // Fetch Expo details
  const fetchExpo = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.get(`/exhibitor/expo/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setExpo(res.data);
      setRegistered(res.data.isRegistered || false);
    } catch (err) {
      console.error(err.response?.data || err);
    }
  };

  // Fetch booths
  const fetchBooths = async () => {
    try {
      const res = await API.get(`/exhibitor/expo/${id}/booths`);
      setBooths(res.data || []);
    } catch (err) {
      console.error(err.response?.data || err);
    }
  };

  // Fetch feedbacks
  const fetchFeedbacks = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.get(`/feedback/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setFeedbacks(res.data || []);
    } catch (err) {
      console.error(err.response?.data || err);
    }
  };

  // ✅ Register visitor
  const register = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("Please login to register.");

      await API.post(
        `/exhibitor/${id}/register`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const confirmOk = window.confirm(
        "✅ Successfully registered! Click OK to download your Visitor Pass."
      );
      setRegistered(true);

      if (confirmOk) {
        generateVisitorPass();
      }
    } catch (err) {
      console.error(err.response?.data || err);
      alert(err.response?.data?.message || "Could not register.");
    }
  };

  // ✅ Generate Visitor Pass (PDF)
  const generateVisitorPass = () => {
    if (!expo || !user) return;

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("🎟️ EventSphere Visitor Pass", 20, 20);

    doc.setFontSize(14);
    doc.text(`Visitor Name: ${user.name}`, 20, 40);
    doc.text(`Email: ${user.email}`, 20, 50);
    doc.text(`Expo: ${expo.title}`, 20, 65);
    doc.text(`Date: ${new Date(expo.date).toLocaleDateString()}`, 20, 75);
    doc.text(`Location: ${expo.location}`, 20, 85);

    doc.setFontSize(12);
    doc.text(
      "Thank you for registering! Please bring this pass for entry.",
      20,
      110
    );

    doc.save(`VisitorPass_${expo.title.replace(/\s+/g, "_")}.pdf`);
  };

  // Submit feedback
  const submitFeedback = async () => {
    if (!feedback.trim()) return alert("Please write your feedback.");
    setSubmittingFeedback(true);

    try {
      const token = localStorage.getItem("token");
      const res = await API.post(
        `/feedback`,
        {
          expoId: id,
          feedback,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setFeedbacks((prev) => [...prev, res.data.newFeedback]);
      setFeedback("");
      alert("Feedback submitted successfully!");
    } catch (err) {
      console.error(err.response || err);
      alert(err.response?.data?.message || "Could not submit feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Delete feedback
  const handleDeleteFeedback = async (feedbackId) => {
    if (!window.confirm("Are you sure you want to delete this feedback?"))
      return;
    try {
      const token = localStorage.getItem("token");
      await API.delete(`/feedback/${feedbackId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFeedbacks((prev) => prev.filter((f) => f._id !== feedbackId));
      alert("Feedback deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Could not delete feedback.");
    }
  };

  if (!expo)
    return (
      <>
        <VisitorNavbar />
        <div style={{ paddingTop: 120 }} className="text-center">
          Loading expo...
        </div>
      </>
    );

  return (
    <div className="bg-light" style={{ overflowX: "hidden" }}>

      {/* HERO Section */}
      <section
        style={{ width: "100vw", position: "relative", textAlign: "center", color: "#fff" }}
      >
        {expo.image && (
          <img
            src={
              expo.image.startsWith("http")
                ? expo.image
                : `http://localhost:5000/uploads/${expo.image}`
            }
            alt={expo.title}
            style={{
              width: "100%",
              height: "500px",
              objectFit: "cover",
              filter: "brightness(60%)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            maxWidth: "850px",
            width: "90%",
          }}
        >
          <h1 className="fw-bold mb-3">{expo.title}</h1>
          <p className="lead text-light mb-4">
            {expo.description || "No description available."}
          </p>

          {/* ✅ Updated Register + Download Button */}
          {registered ? (
            <>
              <button
                className="btn btn-lg"
                style={{
                  borderRadius: 14,
                  background: "#777",
                  color: "#fff",
                  padding: "12px 35px",
                  fontWeight: 600,
                  marginRight: "10px",
                }}
                disabled
              >
                ✅ Registered
              </button>
              <button
                className="btn btn-lg btn-success"
                style={{
                  borderRadius: 14,
                  padding: "12px 35px",
                  fontWeight: 600,
                }}
                onClick={generateVisitorPass}
              >
                Download Pass 🎟️
              </button>
            </>
          ) : (
            <button
              className="btn btn-lg"
              style={{
                borderRadius: 14,
                background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                color: "#fff",
                padding: "12px 35px",
                fontWeight: 600,
              }}
              onClick={register}
            >
              Register Now
            </button>
          )}
        </div>
      </section>

      {/* EXPO DETAILS */}
      <section className="py-5" style={{ backgroundColor: "#fff" }}>
        <div className="container px-4" style={{ maxWidth: "1200px" }}>
          {/* About Expo */}
          <div className="card p-4 mb-4 shadow-sm" style={{ borderRadius: 18 }}>
            <h3 className="fw-bold mb-4">About the Expo</h3>
            <div className="row">
              {[
                {
                  icon: <FaInfoCircle />,
                  label: "Description",
                  value: expo.description || "No description",
                },
                {
                  icon: <FaBuilding />,
                  label: "Organizer",
                  value: expo.organizerName || "—",
                },
                { icon: <FaTag />, label: "Category", value: expo.category || "—" },
                { icon: <FaUsers />, label: "Theme", value: expo.theme || "—" },
                {
                  icon: <FaCalendarAlt />,
                  label: "Date",
                  value: expo.date
                    ? new Date(expo.date).toLocaleDateString()
                    : "—",
                },
                {
                  icon: <FaMapMarkerAlt />,
                  label: "Location",
                  value: expo.location || "—",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="col-md-6 mb-3 d-flex align-items-start"
                >
                  <span className="text-success me-2" style={{ fontSize: 18 }}>
                    {item.icon}
                  </span>
                  <div>
                    <strong>{item.label}:</strong>
                    <p className="mb-0 text-muted">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Booths */}
          <div>
            <h3 className="fw-bold mb-3">Exhibitors & Booths</h3>
            <div className="row g-4">
              {booths.length ? (
                booths.map((b, i) => (
                  <div key={i} className="col-md-4 col-sm-6">
                    <div
                      className="card shadow-sm h-100 p-3"
                      style={{ borderRadius: 18 }}
                    >
                      <h5 className="fw-bold mb-1">{b.title}</h5>
                      <div className="mb-2">
                        <small className="text-muted">
                          Exhibitor: {b.exhibitor?.name || "—"}
                        </small>
                        <br />
                        <small className="text-muted">
                          {b.exhibitor?.email || "—"}
                        </small>
                      </div>
                      <div className="text-muted" style={{ fontSize: "0.9rem" }}>
                        <div>
                          <strong>Size:</strong> {b.size || "—"}
                        </div>
                        <div>
                          <strong>Description:</strong> {b.description}
                        </div>
                      </div>
                      {b.image && (
                        <img
                          src={
                            b.image.startsWith("http")
                              ? b.image
                              : `http://localhost:5000/uploads/${b.image}`
                          }
                          alt={b.title}
                          className="mt-3"
                          style={{
                            width: "100%",
                            height: "200px",
                            objectFit: "cover",
                            borderRadius: 14,
                          }}
                        />
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted">No booths available yet.</p>
              )}
            </div>
          </div>

          {/* Feedback Form */}
          {registered && (
            <div
              className="card p-4 mt-5 shadow-sm"
              style={{ borderRadius: 18 }}
            >
              <h3 className="fw-bold mb-3">Submit Your Feedback</h3>
              <textarea
                className="form-control mb-3"
                rows={4}
                placeholder="Write your feedback here..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
              <button
                className="btn btn-success mb-4"
                disabled={submittingFeedback}
                onClick={submitFeedback}
              >
                {submittingFeedback ? "Submitting..." : "Submit Feedback"}
              </button>

              {/* Display Feedbacks */}
              {feedbacks.length > 0 && (
                <div className="mt-3">
                  <h5 className="fw-bold mb-3">Visitor Feedbacks</h5>
                  {feedbacks.map((f, i) => (
                    <div key={i} className="mb-3 p-3 border rounded">
                      <strong>
                        {f.userId.name} ({f.userId.email})
                      </strong>
                      <p className="mb-0">{f.feedback}</p>
                      <small className="text-muted">
                        {new Date(f.createdAt).toLocaleString()}
                      </small>

                      {/* Delete Button (only for the owner) */}
                      {f.userId.id === user.id && (
                        <button
                          className="btn btn-sm btn-danger ms-3"
                          onClick={() => handleDeleteFeedback(f._id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

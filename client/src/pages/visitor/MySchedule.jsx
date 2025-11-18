import { useEffect, useState } from "react";
import API from "../../api/axios";
import { Link } from "react-router-dom";
import VisitorNavbar from "./VisitorNavbar";
import Footer from "../../components/Footer";

export default function MySchedule() {
  const [items, setItems] = useState([]);
  const user = JSON.parse(localStorage.getItem("user")) || { name: "Visitor" };

  useEffect(() => {
    fetchMySchedule();
  }, []);

  // Fetch my registered expos
  const fetchMySchedule = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.get("/users/me/registrations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems(res.data || []);
    } catch (err) {
      console.error("Failed to fetch schedule:", err);
    }
  };

  // Cancel a registration
const cancel = async (expoId) => {
  if (!window.confirm("Cancel this registration?")) return;

  try {
    const token = localStorage.getItem("token");
    const res = await API.delete(`users/registrations/${expoId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    // Update state
    setItems((prev) => prev.filter((it) => it.expoId !== expoId));
    alert(res.data.message);
  } catch (err) {
    console.error("Cancel failed:", err.response || err);
    alert(err.response?.data?.message || "Could not cancel registration");
  }
};


  return (
    <div className="min-vh-100 bg-light" style={{ overflowX: "hidden" }}>
      {/* Hero Section */}
      <section
        className="position-relative d-flex justify-content-center align-items-center text-center text-light"
        style={{
          minHeight: "70vh",
          width: "100vw",
          overflow: "hidden",
        }}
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
            width: "100vw",
            height: "100%",
            objectFit: "cover",
          }}
        >
          <source src="/assets/landing.mp4" type="video/mp4" />
        </video>

        <div
          className="position-absolute w-100 h-100"
          style={{ background: "rgba(0, 0, 0, 0.45)", zIndex: -1 }}
        />

        <div
          className="p-5 rounded shadow-lg text-center"
          style={{
            background: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(12px)",
            maxWidth: "800px",
            color: "#fff",
          }}
        >
          <h1 className="display-4 fw-bold mb-3">Hello, {user.name} 👋</h1>
          <p className="lead mb-4">
            Here’s your personal schedule — manage your registered expos and sessions with ease.
          </p>
          <Link
            to="/visitor/explore"
            className="btn btn-lg shadow-sm text-white"
            style={{
              borderRadius: "14px",
              padding: "12px 35px",
              background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
              fontWeight: 600,
            }}
          >
            Explore Expos
          </Link>
        </div>
      </section>

      {/* Schedule Section */}
      <section className="container-fluid px-4 py-5">
        <h2 className="fw-bold text-success mb-3">My Schedule</h2>
        <p className="text-muted mb-4">
          Your registered expos and sessions — manage them here.
        </p>

        {items.length ? (
          <div className="row g-4">
            {items.map((it) => (
              <div key={it._id} className="col-lg-6 col-md-8 col-sm-12">
                <div className="card shadow-lg border-0 h-100">
                  {it.image && (
                    <img
                      src={it.image}
                      className="card-img-top"
                      alt={it.expoTitle}
                      style={{ height: "200px", objectFit: "cover" }}
                    />
                  )}
                  <div className="card-body d-flex flex-column justify-content-between">
                    <div>
                      <Link
                        to={`/visitor/expo/${it.expoId}`}
                        className="fw-bold text-success h5 d-block mb-1"
                      >
                        {it.expoTitle}
                      </Link>
                      <div className="text-muted small mb-1">
                        {new Date(it.date).toLocaleString()}
                      </div>
                      {it.note && <div className="small text-muted">{it.note}</div>}
                      {it.location && <div className="small text-muted">📍 {it.location}</div>}
                    </div>
                    <div className="mt-3 text-end d-flex justify-content-end gap-2">
  <Link
    to={`/visitor/expo/${it.expoId}`}
    className="btn btn-outline-success"
  >
    View
  </Link>
  <button
    className="btn btn-outline-danger"
    onClick={() => cancel(it.expoId)}
  >
    Cancel
  </button>
</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-5 bg-white rounded shadow-lg">
            <h5>No registrations yet</h5>
            <p className="text-muted">
              Explore expos and register to add them to your schedule.
            </p>
            <Link
              to="/visitor/explore"
              className="btn btn-success mt-3"
              style={{
                background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                borderRadius: "10px",
              }}
            >
              Explore Expos
            </Link>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}

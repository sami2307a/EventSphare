import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";

export default function VisitorDashboard() {
  const [upcomingExpos, setUpcomingExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user")) || { name: "Guest" };

  useEffect(() => {
    fetchExpos();
  }, []);

  const fetchExpos = async () => {
  try {
    const res = await API.get("/expos"); // fetch all expos
    // filter only those expos which have at least 1 exhibitor approved
    const exhibitorExpos = res.data.filter(expo => expo.exhibitors?.length > 0);
    setUpcomingExpos(exhibitorExpos.slice(0, 3));
  } catch (error) {
    console.error("Error loading expos", error);
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="bg-light min-vh-100" style={{ overflowX: "hidden" }}>

      {/* 🌟 Hero Section */}
      <section
        className="position-relative d-flex flex-column justify-content-center align-items-center text-center text-light"
        style={{ minHeight: "100vh", width: "100vw" }}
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
            height: "100vh",
            objectFit: "cover",
          }}
        >
          <source src="/assets/visitorhome.mp4" type="video/mp4" />
        </video>

        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.55)",
            zIndex: -1,
          }}
        />

        <div
          className="p-5 rounded shadow-lg text-center"
          style={{
            background: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(12px)",
            width: "90%",
            maxWidth: "750px",
            color: "#fff",
          }}
        >
          <h1
            className="fw-bold mb-3"
            style={{
              fontSize: "3rem",
              textShadow: "2px 2px 10px rgba(0,0,0,0.4)",
            }}
          >
            Welcome, {user.name || "Visitor"} 👋
          </h1>
          <p className="lead mb-4">
            Discover global expos, connect with exhibitors, and plan your
            journey — all from one dashboard.
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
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
            <Link
              to="/visitor/profile"
              className="btn btn-outline-light btn-lg"
              style={{
                borderRadius: "14px",
                padding: "12px 35px",
                fontWeight: 500,
              }}
            >
              View Profile
            </Link>
          </div>
        </div>
      </section>

      {/* 🎪 Upcoming Expos */}
      <section
        className="py-5"
        style={{ background: "linear-gradient(135deg, #f8fff9, #ffffff)" }}
      >
        <div className="container-fluid px-4">
          <h3 className="fw-bold text-success mb-4 text-center">
            Upcoming Expos
          </h3>
          <div className="row justify-content-center">
            {loading ? (
              <p className="text-center text-muted">Loading expos...</p>
            ) : upcomingExpos.length ? (
              upcomingExpos.map((expo) => (
                <div key={expo._id} className="col-md-4 col-sm-6 mb-4">
                  <div
                    className="card border-0 shadow-sm h-100"
                    style={{
                      borderRadius: "22px",
                      overflow: "hidden",
                      transition: "transform 0.3s ease",
                    }}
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
                    <div className="card-body">
                      <h5 className="fw-bold text-success">{expo.title}</h5>
                      <p className="text-muted">
                        {expo.description?.slice(0, 80) || "No description"}...
                      </p>
                      <Link
                        to={`/visitor/expo/${expo._id}`}
                        className="btn btn-success btn-sm"
                        style={{
                          borderRadius: "10px",
                          background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                        }}
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted">
                No expos available currently.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 💡 About Section */}
      <section
        className="py-5 text-center text-dark"
        style={{ background: "linear-gradient(135deg,#e8f5e9,#ffffff)" }}
      >
        <div className="container">
          <h3 className="fw-bold text-success mb-4">About EventsPhare</h3>
          <p className="lead mx-auto" style={{ maxWidth: "900px" }}>
            EventsPhare is a revolutionary digital platform that bridges the gap
            between event organizers, exhibitors, and visitors. Our mission is
            to bring people together through innovation, collaboration, and
            opportunities for growth. From technology expos to cultural fairs,
            EventsPhare transforms how you experience global exhibitions — with
            simplicity, style, and speed.
          </p>
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRh3phDLea_ytU3EEfv876B1ehGqHpamXAEUA&s"
            alt="About EventsPhare"
            className="img-fluid rounded shadow mt-4"
            style={{ maxHeight: "400px", objectFit: "cover" }}
          />
        </div>
      </section>

      {/* ⚡ Quick Actions */}
      <section className="container-fluid py-5 px-4">
        <h3 className="fw-bold text-success mb-4 text-center">Quick Access</h3>
        <div className="row justify-content-center g-4">
          {[
            {
              title: "My Schedule",
              link: "/visitor/schedule",
              icon: "calendar-event",
              color: "#43a047",
            },
            
            {
              title: "Messages",
              link: "/visitor/messages",
              icon: "chat-dots",
              color: "#388e3c",
            },
            {
              title: "Profile",
              link: "/visitor/profile",
              icon: "person-circle",
              color: "#66bb6a",
            },
          ].map((item, index) => (
            <div key={index} className="col-md-3 col-sm-6">
              <Link to={item.link} className="text-decoration-none">
                <div
                  className="card text-center border-0 shadow-lg h-100 position-relative overflow-hidden"
                  style={{
                    borderRadius: "24px",
                    transition: "all 0.35s ease",
                    background: `linear-gradient(135deg, ${item.color}15, #ffffff)`,
                  }}
                >
                  <div
                    className="position-absolute"
                    style={{
                      top: "-40px",
                      right: "-40px",
                      width: "120px",
                      height: "120px",
                      background: `radial-gradient(circle, ${item.color}40, transparent 70%)`,
                      borderRadius: "50%",
                      zIndex: 0,
                    }}
                  ></div>
                  <div
                    className="card-body py-4 position-relative"
                    style={{ zIndex: 1 }}
                  >
                    <i
                      className={`bi bi-${item.icon} fs-1 mb-3`}
                      style={{ color: item.color }}
                    ></i>
                    <h5 className="fw-semibold text-dark">{item.title}</h5>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 📞 Contact Section */}
      <section
        className="py-5 text-center text-dark"
        style={{
          background: "linear-gradient(135deg,#e8f5e9,#ffffff)",
        }}
      >
        <div className="container">
          <h3 className="fw-bold text-success mb-4">Get in Touch</h3>
          <p className="mb-5">
            Have a question, suggestion, or partnership idea? We’d love to hear
            from you!
          </p>
          <div className="row justify-content-center">
            <div className="col-md-6">
              <form
                className="p-4 rounded shadow-sm"
                style={{
                  background: "white",
                  borderRadius: "20px",
                }}
              >
                <input
                  type="text"
                  className="form-control mb-3"
                  placeholder="Your Name"
                />
                <input
                  type="email"
                  className="form-control mb-3"
                  placeholder="Your Email"
                />
                <textarea
                  rows="4"
                  className="form-control mb-3"
                  placeholder="Your Message"
                ></textarea>
                <button
                  type="button"
                  className="btn btn-success px-4"
                  style={{
                    background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                    borderRadius: "10px",
                  }}
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
          <div className="mt-5">
            <p className="mb-1">
              <i className="bi bi-envelope-fill text-success me-2"></i>
              contact@eventsphare.com
            </p>
            <p>
              <i className="bi bi-telephone-fill text-success me-2"></i> +92 (3702433182)
            </p>
          </div>
        </div>
      </section>

      {/* 💬 Testimonials */}
      <section
        className="py-5"
        style={{
          background: "linear-gradient(135deg,#ffffff,#f1fff0)",
        }}
      >
        <div className="container text-center">
          <h3 className="fw-bold text-success mb-5">What People Say</h3>
          <div className="row justify-content-center g-4">
            {[
              {
                name: "Sarah Williams",
                text: "EventsPhare made my expo visit seamless! From schedules to networking, everything was perfect.",
                img: "https://randomuser.me/api/portraits/women/45.jpg",
              },
              {
                name: "David Johnson",
                text: "As an exhibitor, I could connect with hundreds of visitors easily. This platform is a game-changer!",
                img: "https://randomuser.me/api/portraits/men/34.jpg",
              },
              {
                name: "Emily Carter",
                text: "Loved the modern interface and real-time updates. Attending expos has never been this easy.",
                img: "https://randomuser.me/api/portraits/women/52.jpg",
              },
            ].map((t, i) => (
              <div key={i} className="col-md-4">
                <div
                  className="card border-0 shadow-sm h-100 p-4"
                  style={{
                    borderRadius: "20px",
                    background: "#ffffff",
                    transition: "transform 0.3s",
                  }}
                >
                  <img
                    src={t.img}
                    alt={t.name}
                    className="rounded-circle mx-auto mb-3"
                    style={{
                      width: "80px",
                      height: "80px",
                      objectFit: "cover",
                    }}
                  />
                  <p className="text-muted mb-3">“{t.text}”</p>
                  <h6 className="fw-bold text-success">{t.name}</h6>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 🌿 Footer */}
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
            © {new Date().getFullYear()}{" "}
            <strong style={{ color: "#2e7d32" }}>EventsPhare</strong> | All
            Rights Reserved
          </p>
          <small
            style={{
              color: "#388e3c",
              display: "block",
              marginTop: "3px",
            }}
          >
            Designed for innovation, collaboration, and global growth 🌿
          </small>
        </div>
      </footer>
    </div>
  );
}

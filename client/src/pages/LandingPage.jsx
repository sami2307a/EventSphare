import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";

export default function LandingPage() {
  const [expos, setExpos] = useState([]);

  useEffect(() => {
    fetchPublicExpos();
  }, []);

  const fetchPublicExpos = async () => {
    try {
      const res = await API.get("/expos");
      setExpos(res.data);
    } catch (error) {
      console.error("Error fetching expos", error);
    }
  };

  return (
    <div className="position-relative w-100" style={{ overflowX: "hidden" }}>
      {/* ✅ Full-width Navbar */}
      <nav
        className="navbar navbar-expand-lg position-fixed top-0 w-100"
        style={{
          zIndex: 100,
          background: "rgba(255,255,255,0.1)",
          backdropFilter: "blur(10px)",
          padding: "1rem 2rem",
          width: "100vw",
        }}
      >
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <Link
            className="navbar-brand fw-bold fs-3 text-success"
            to="/"
            style={{ textShadow: "1px 1px 4px rgba(0,0,0,0.5)" }}
          >
            EventSPhare
          </Link>
          <div>
            <Link
              to="/login"
              className="btn btn-outline-success me-2"
              style={{ borderRadius: "12px" }}
            >
              Login
            </Link>
            <Link
              to="/roleselect"
              className="btn btn-success"
              style={{
                borderRadius: "12px",
                background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
              }}
            >
              Register
            </Link>
          </div>
        </div>
      </nav>

      {/* ✅ Hero Section full width */}
      <section
        className="position-relative d-flex justify-content-center align-items-center text-center text-light"
        style={{
          minHeight: "100vh",
          width: "100vw",
          paddingTop: "100px",
          margin: 0,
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
            height: "100vh",
            objectFit: "cover",
          }}
        >
          <source src="/assets/landing.mp4" type="video/mp4" />
        </video>

        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.45)",
            zIndex: -1,
          }}
        />

        <div
          className="p-5 rounded shadow-lg"
          style={{
            background: "rgba(255,255,255,0.15)",
            backdropFilter: "blur(15px)",
            maxWidth: "800px",
            color: "#fff",
          }}
        >
          <h1 className="display-3 fw-bold mb-3">
            Welcome to EventSPhare
          </h1>
          <p className="lead mb-4">
            Discover and manage expos from around the world — whether you’re an
            admin, exhibitor, or visitor, EventsPhare makes it simple.
          </p>
          <div>
            <Link
              to="/login"
              className="btn btn-lg shadow-sm text-white me-3"
              style={{
                borderRadius: "12px",
                background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                padding: "12px 35px",
                fontWeight: 600,
              }}
            >
              Get Started
            </Link>
            <Link
              to="/roleselect"
              className="btn btn-outline-light btn-lg px-4 py-2"
              style={{ borderRadius: "12px" }}
            >
              Join Now
            </Link>
          </div>
        </div>
      </section>

      {/* ✅ About Section - Full width */}
      <section className="container-fluid py-5" style={{ width: "100vw" }}>
        <div className="row align-items-center px-5">
          <div className="col-md-6 pe-md-5">
            <h2 className="fw-bold text-success mb-4" style={{ fontSize: "2.5rem" }}>
              About EventSPhare
            </h2>
            <p className="fs-5 text-dark">
              EventSPhare connects people through global expos and events. Whether
              you're a visitor, exhibitor, or organizer — EventsPhare brings the
              entire experience to your fingertips.
            </p>
            <ul className="fs-5 text-dark">
              <li>✅ Create and manage expos effortlessly</li>
              <li>✅ Explore global events from anywhere</li>
              <li>✅ Network and grow your professional circle</li>
            </ul>
          </div>
          <div className="col-md-6 text-center">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTALulPFtfAt0EB57lRmhtNZkbcVBfG3lLhA&s"
              className="img-fluid rounded shadow-lg"
              alt="About"
              style={{ width: "90%", maxWidth: "550px", height: "auto" }}
            />
          </div>
        </div>
      </section>

      {/* ✅ Upcoming Expos (Clean, Image-based, No Button) */}
<section className="py-5 bg-light w-100" style={{ width: "100vw" }}>
  <div className="container-fluid text-center px-5">
    <h2 className="fw-bold text-success mb-4">Upcoming Expos</h2>

    <div className="row justify-content-center">
      {expos.length > 0 ? (
        expos.slice(0, 3).map((expo, i) => (
          <div key={i} className="col-md-4 col-sm-6 col-10 mb-4">
            <div
              className="card shadow-lg border-0 h-100 position-relative overflow-hidden"
              style={{
                borderRadius: "22px",
                transition: "all 0.35s ease",
                background: "linear-gradient(145deg, #ffffff, #f8fff9)",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.transform = "translateY(-6px)")
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.transform = "translateY(0)")
              }
            >
              {/* Expo Image */}
              <div className="position-relative">
                <img
                  src={
                    expo.image
                      ? expo.image.startsWith("http")
                        ? expo.image
                        : `http://localhost:5000/uploads/${expo.image}`
                      : "https://via.placeholder.com/600x350?text=Expo+Image"
                  }
                  className="card-img-top"
                  alt={expo.title}
                  style={{
                    height: "230px",
                    objectFit: "cover",
                    borderTopLeftRadius: "22px",
                    borderTopRightRadius: "22px",
                    transition: "transform 0.4s ease",
                  }}
                />
                {/* Image Overlay */}
                <div
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{
                    background:
                      "linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.4))",
                    borderTopLeftRadius: "22px",
                    borderTopRightRadius: "22px",
                  }}
                ></div>
              </div>

              {/* Expo Content */}
              <div className="card-body text-start">
                <h5 className="fw-bold text-success">{expo.title}</h5>
                <p className="text-muted mb-0">
                  {expo.description
                    ? expo.description.slice(0, 90) + "..."
                    : "No description available."}
                </p>
              </div>
            </div>
          </div>
        ))
      ) : (
        <p className="text-muted">No expos available right now.</p>
      )}
    </div>
  </div>

  {/* Hover Style */}
  <style>
    {`
      .card:hover img {
        transform: scale(1.05);
      }
      .card:hover {
        box-shadow: 0 10px 25px rgba(56,142,60,0.2);
      }
    `}
  </style>
</section>

      {/* ✅ Testimonials Full width */}
      <section className="py-5 bg-white w-100" style={{ width: "100vw" }}>
        <div className="container-fluid text-center px-5">
          <h2 className="fw-bold text-success mb-5">What Our Users Say</h2>
          <div className="row justify-content-center">
            {[
              {
                name: "Sarah Johnson",
                role: "Visitor",
                text: "ExpoWorld made it so easy to find amazing events nearby.",
              },
              {
                name: "David Lee",
                role: "Organizer",
                text: "Managing my expos has never been simpler. Great platform!",
              },
              {
                name: "Ayesha Khan",
                role: "Exhibitor",
                text: "I gained so many new clients after exhibiting through ExpoWorld.",
              },
            ].map((t, i) => (
              <div key={i} className="col-md-3 col-sm-6 col-10 mb-4">
                <div
                  className="p-4 rounded shadow bg-light h-100"
                  style={{ borderLeft: "5px solid #2e7d32" }}
                >
                  <p className="text-dark">“{t.text}”</p>
                  <h6 className="fw-bold text-success mt-3">{t.name}</h6>
                  <small className="text-muted">{t.role}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ✅ Contact Section Full width */}
      <section className="py-5 text-dark w-100" style={{ width: "100vw" }}>
        <div className="container-fluid px-5">
          <h2 className="fw-bold text-success text-center mb-4">Contact Us</h2>
          <div className="row align-items-center">
            <div className="col-md-6 mb-4">
              <form className="p-4 rounded shadow bg-light">
                <input type="text" className="form-control mb-3" placeholder="Your Name" />
                <input type="email" className="form-control mb-3" placeholder="Your Email" />
                <textarea className="form-control mb-3" placeholder="Your Message" rows="4"></textarea>
                <button
                  className="btn btn-success w-100"
                  style={{
                    background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                    borderRadius: "10px",
                  }}
                >
                  Send Message
                </button>
              </form>
            </div>
            <div className="col-md-6 text-center">
              <h5 className="text-success mb-3">Get in Touch</h5>
              <p>
                <strong>Email:</strong> support@expoworld.com <br />
                <strong>Phone:</strong> +92 3702433182
              </p>
              <iframe
                title="map"
                src="https://maps.google.com/maps?q=Karachi&t=&z=13&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="250"
                style={{ border: 0, borderRadius: "12px" }}
                allowFullScreen
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* ✅ Footer full width */}
      <footer
  className="text-dark text-center py-4 mt-5 w-100"
  style={{
    background: "linear-gradient(135deg, #e8f5e9, #f1fff0)", // soft white-green gradient
    borderTop: "3px solid #56ab2f",
    boxShadow: "0 -2px 12px rgba(0,0,0,0.1)",
  }}
>
  <div className="container">
    <p
      className="mb-1 fw-semibold"
      style={{
        fontSize: "1rem",
        color: "#2e7d32",
        letterSpacing: "0.3px",
      }}
    >
      © {new Date().getFullYear()}{" "}
      <strong style={{ color: "#56ab2f" }}>EventSPhare</strong> | All Rights Reserved
    </p>

    <small
      style={{
        color: "#388e3c",
        display: "block",
        fontSize: "0.9rem",
        marginTop: "3px",
      }}
    >
      Designed for innovation, collaboration, and global growth 🌱
    </small>

    {/* ✅ Social Media Icons */}
    <div className="mt-3">
      {[
        { icon: "facebook", url: "#" },
        { icon: "instagram", url: "#" },
        { icon: "linkedin", url: "#" },
      ].map((s, i) => (
        <a
          key={i}
          href={s.url}
          style={{
            color: "#2e7d32",
            fontSize: "1.5rem",
            margin: "0 10px",
            transition: "all 0.3s ease",
          }}
          onMouseOver={(e) => (e.currentTarget.style.color = "#81c784")}
          onMouseOut={(e) => (e.currentTarget.style.color = "#2e7d32")}
        >
          <i className={`bi bi-${s.icon}`}></i>
        </a>
      ))}
    </div>
  </div>
</footer>

    </div>
  );
}

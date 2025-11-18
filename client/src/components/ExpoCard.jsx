// src/components/ExpoCard.jsx
import { Link } from "react-router-dom";

export default function ExpoCard({ expo }) {
  return (
    <div
      className="card border-0 shadow-lg h-100 position-relative overflow-hidden"
      style={{
        borderRadius: "24px",
        transition: "all 0.35s ease",
        background: "linear-gradient(145deg, #ffffff, #f8fff9)",
      }}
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
          alt={expo.title}
          className="card-img-top"
          style={{
            height: 230,
            objectFit: "cover",
            borderTopLeftRadius: "24px",
            borderTopRightRadius: "24px",
            transition: "transform 0.4s ease",
          }}
        />
        {/* Image overlay gradient */}
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            background: "linear-gradient(to bottom, rgba(0,0,0,0.15), rgba(0,0,0,0.45))",
            borderTopLeftRadius: "24px",
            borderTopRightRadius: "24px",
          }}
        ></div>
      </div>

      {/* Card Content */}
      <div className="card-body position-relative" style={{ zIndex: 2 }}>
        <h5 className="fw-bold text-success mb-2">{expo.title}</h5>
        <p
          className="text-muted mb-3"
          style={{
            fontSize: "0.95rem",
            lineHeight: "1.5",
            minHeight: "60px",
          }}
        >
          {expo.description
            ? expo.description.length > 110
              ? expo.description.slice(0, 110) + "..."
              : expo.description
            : "No description available."}
        </p>

        {/* Info Bar */}
        <div className="d-flex justify-content-between align-items-center">
          <small className="text-muted">
            📅 {expo.date ? new Date(expo.date).toLocaleDateString() : "TBA"}
          </small>
          <Link
            to={`/visitor/expo/${expo._id}`}
            className="btn btn-sm text-white px-3"
            style={{
              borderRadius: "10px",
              background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
              boxShadow: "0 3px 10px rgba(46,125,50,0.3)",
              fontWeight: "500",
            }}
          >
            View
          </Link>
        </div>
      </div>

      {/* Hover Glow Effect */}
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{
          borderRadius: "24px",
          transition: "all 0.35s ease",
        }}
      ></div>

      <style>
        {`
          .card:hover img {
            transform: scale(1.05);
          }
          .card:hover {
            transform: translateY(-8px);
            box-shadow: 0 10px 25px rgba(56,142,60,0.2);
          }
        `}
      </style>
    </div>
  );
}

// src/components/Footer.jsx
export default function Footer() {
  return (
    <footer
      className="text-dark text-center py-4 mt-5"
      style={{
        background: "linear-gradient(135deg, #e8f5e9, #f1fff0)",
        borderTop: "3px solid #56ab2f",
      }}
    >
      <div className="container">
        <p className="mb-1 fw-semibold">
          © {new Date().getFullYear()} <strong style={{ color: "#56ab2f" }}>EventsPhare</strong> | All Rights Reserved
        </p>
        <small style={{ color: "#388e3c", display: "block", marginTop: 4 }}>
          Designed for innovation, collaboration, and global growth 🌱
        </small>
      </div>
    </footer>
  );
}

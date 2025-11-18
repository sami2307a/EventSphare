import { useEffect, useState } from "react";
import API from "../../api/axios";
import ExpoCard from "../../components/ExpoCard";
import VisitorNavbar from "./VisitorNavbar";
import Footer from "../../components/Footer";

export default function ExploreExpos() {
  const [expos, setExpos] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExpos();
    // eslint-disable-next-line
  }, [page]);

  const fetchExpos = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/expos?page=${page}&limit=6`);
      // 🌟 Filter: Only expos with at least 1 approved exhibitor
      const exhibitorExpos = (res.data.data || res.data).filter(
        (expo) => expo.exhibitors?.length > 0
      );

      if (page === 1) setExpos(exhibitorExpos);
      else setExpos((prev) => [...prev, ...exhibitorExpos]);

      setHasMore(
        (res.data.meta && res.data.meta.hasNext) ||
        (res.data.length && res.data.length >= 6)
      );
    } catch (err) {
      console.error("Error loading expos", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔍 Search & Category Filter
  const filtered = expos.filter((e) => {
    if (category !== "all" && e.category !== category) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      (e.title || "").toLowerCase().includes(q) ||
      (e.description || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-vh-100 bg-light" style={{ overflowX: "hidden" }}>

      {/* 🎥 Hero Section */}
      <section
        className="position-relative d-flex justify-content-center align-items-center text-center text-light"
        style={{
          minHeight: "70vh",
          width: "100vw",
          paddingTop: "70px",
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
          style={{ background: "rgba(0,0,0,0.45)", zIndex: -1 }}
        />

        <div
          className="p-4 p-md-5 rounded shadow-lg text-center"
          style={{
            maxWidth: "900px",
            background: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(12px)",
            color: "#fff",
          }}
        >
          <h1 className="display-4 fw-bold mb-3">Explore Expos</h1>
          <p className="lead mb-4">
            Discover expos by date, category, or topic — find events happening near you.
          </p>
        </div>
      </section>

      {/* 🔍 Search & Filters */}
      <section className="container-fluid px-4 py-5">
        <div className="row g-3 align-items-center mb-4">
          <div className="col-md-15">
            <div className="input-group shadow-sm">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search expos, topics or exhibitors..."
                className="form-control border-success"
              />
              <button
                className="btn btn-success"
                onClick={() => setPage(1)}
                style={{ background: "linear-gradient(90deg,#2e7d32,#56ab2f)" }}
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* 📦 Expo Cards */}
        <div className="row g-4">
          {loading ? (
            <p className="text-center text-muted">Loading expos...</p>
          ) : filtered.length ? (
            filtered.map((expo) => (
              <div key={expo._id} className="col-lg-4 col-md-6 col-sm-12">
                <ExpoCard expo={expo} />
              </div>
            ))
          ) : (
            <div className="col-12">
              <div className="text-center p-5 bg-white rounded shadow-lg">
                <h5>No expos found</h5>
                <p className="text-muted">Try changing filters or search terms.</p>
              </div>
            </div>
          )}
        </div>

        {/* 📥 Load More */}
        <div className="text-center mt-4">
          {hasMore && !loading ? (
            <button
              className="btn btn-success shadow-sm"
              onClick={() => setPage((p) => p + 1)}
              style={{ background: "linear-gradient(90deg,#2e7d32,#56ab2f)" }}
            >
              Load More
            </button>
          ) : (
            <small className="text-muted">{!loading ? "No more expos to load" : ""}</small>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

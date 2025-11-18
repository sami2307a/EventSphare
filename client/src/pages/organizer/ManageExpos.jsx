import { useEffect, useState } from "react";
import OrganizerSidebar from "./OrganizerSidebar";
import OrganizerNavbar from "./OrganizerNavbar";
import API from "../../api/axios";
import { useNavigate } from "react-router-dom";

export default function ManageExpos() {
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newExhibitors, setNewExhibitors] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768); // Auto open on desktop
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Fetch all expos
  const fetchExpos = async () => {
    setLoading(true);
    try {
      const res = await API.get("/expos", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExpos(res.data.data || res.data);
    } catch (err) {
      console.error("❌ Error fetching expos:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch new exhibitors
  const fetchNewExhibitors = async () => {
    try {
      const res = await API.get("/organizer/new-exhibitors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const counts = {};
      res.data.forEach(item => {
        counts[item.expoId] = item.count;
      });
      setNewExhibitors(counts);
    } catch (err) {
      console.error("❌ Error fetching new exhibitors:", err);
    }
  };

  useEffect(() => {
    fetchExpos();
    fetchNewExhibitors();

    const handleResize = () => {
      if (window.innerWidth >= 768) setSidebarOpen(true);
      if (window.innerWidth < 768) setSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expo?")) return;
    try {
      await API.delete(`/expos/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Expo deleted successfully!");
      fetchExpos();
      fetchNewExhibitors();
    } catch (err) {
      console.error("❌ Error deleting expo:", err);
      alert("Delete failed. Please try again.");
    }
  };

  const isMobile = window.innerWidth < 768;

  return (
    <div style={{ display: "flex", minHeight: "100vh", width: "100vw" }}>
      {/* Sidebar */}
      <OrganizerSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Mobile Overlay */}
      {sidebarOpen && isMobile && (
        <div
          onClick={toggleSidebar}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.3)",
            zIndex: 1000,
          }}
        />
      )}

      {/* Main Content */}
      <div
        style={{
          flexGrow: 1,
          marginLeft: sidebarOpen && !isMobile ? 260 : 0,
          width: sidebarOpen && !isMobile ? "calc(100% - 260px)" : "100%",
          transition: "all 0.3s",
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          background: "#f5f6fa",
        }}
      >
        {/* Navbar */}
        <OrganizerNavbar toggleSidebar={toggleSidebar} />

        {/* Page Content */}
        <div style={{ flex: 1, padding: "20px 40px" }}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 className="fw-bold text-success mb-0">Manage Expos</h3>
            <button
              className="btn btn-success px-4"
              onClick={() => navigate("/organizer/create")}
            >
              + Create Expo
            </button>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-success" role="status"></div>
            </div>
          ) : expos.length === 0 ? (
            <div className="text-center text-muted py-5">
              No expos found. Create one to get started.
            </div>
          ) : (
            <div className="row g-4">
              {expos.map((expo) => (
                <div key={expo._id} className="col-12 col-md-6 col-lg-4">
                  <div
                    className="card shadow-sm border-0 h-100 d-flex flex-column justify-content-between"
                    style={{ borderRadius: "12px" }}
                  >
                    {/* Expo Info */}
                    <div className="p-3 d-flex align-items-center gap-3">
                      <img
                        src={
                          expo.image
                            ? expo.image.startsWith("http")
                              ? expo.image
                              : `http://localhost:5000/uploads/${expo.image}`
                            : "https://via.placeholder.com/150x100"
                        }
                        alt={expo.title}
                        style={{
                          width: 110,
                          height: 80,
                          objectFit: "cover",
                          borderRadius: 10,
                        }}
                      />
                      <div className="flex-grow-1">
                        <h6 className="fw-bold text-success mb-1">{expo.title}</h6>
                        <p className="text-muted small mb-1">
                          {expo.date?.slice(0, 10)} • {expo.location}
                        </p>
                        <p className="text-muted small mb-0">
                          {expo.description?.slice(0, 80)}...
                        </p>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div
                      className="d-flex justify-content-between align-items-center border-top px-3 py-2 flex-wrap"
                      style={{ background: "#f9f9f9" }}
                    >
                      <div>
                        <span className="small text-muted">
                          Created By: {expo.createdBy?.name || "Organizer"} |{" "}
                          {expo.exhibitors?.length || 0} Exhibitors
                        </span>
                        {newExhibitors[expo._id] > 0 && (
                          <span className="badge bg-warning text-dark ms-2">
                            🔔 {newExhibitors[expo._id]} new exhibitor
                          </span>
                        )}
                      </div>
                      <div className="d-flex gap-2 mt-2 mt-md-0 flex-wrap">
                        <button
                          className="btn btn-outline-success btn-sm"
                          onClick={() => navigate(`/organizer/editexpo/${expo._id}`)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(expo._id)}
                        >
                          Delete
                        </button>
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => navigate(`/organizer/expos/${expo._id}`)}
                        >
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

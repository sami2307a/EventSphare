import { useEffect, useState } from "react";
import OrganizerSidebar from "./OrganizerSidebar";
import OrganizerNavbar from "./OrganizerNavbar";
import API from "../../api/axios";
import { useNavigate } from "react-router-dom";

export default function ManageExhibitors() {
  const [pending, setPending] = useState([]);
  const [approved, setApproved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await API.get("/organizer/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPending(res.data.pendingExhibitors || []);
      setApproved(res.data.approvedExhibitors || []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const handleResize = () => setSidebarOpen(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = window.innerWidth < 768;

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-success" role="status"></div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", width: "100vw", minHeight: "100vh", background: "#f5f6fa" }}>
      {/* Sidebar */}
      <OrganizerSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Mobile overlay */}
      {sidebarOpen && isMobile && (
        <div
          onClick={toggleSidebar}
          style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.3)", zIndex: 1000 }}
        />
      )}

      {/* Main content */}
      <div style={{
        flexGrow: 1,
        marginLeft: sidebarOpen && !isMobile ? 260 : 0,
        width: sidebarOpen && !isMobile ? "calc(100% - 260px)" : "100%",
        transition: "all 0.3s",
        display: "flex",
        flexDirection: "column",
      }}>
        <OrganizerNavbar toggleSidebar={toggleSidebar} />

        <div className="container-fluid py-4">

          

          {/* Approved Exhibitors */}
          <h3 className="fw-bold text-success mb-4">Approved Exhibitors</h3>
          {approved.length === 0 ? (
            <div className="text-muted">No approved exhibitors yet</div>
          ) : (
            <div className="row g-4">
              {approved.map((a) => (
                <div key={a._id} className="col-12 col-md-6 col-lg-4">
                  <div className="card shadow-sm h-100 d-flex flex-column justify-content-between"
                    style={{ borderRadius: "12px", transition: "transform 0.3s", cursor: "pointer" }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-5px)")}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
                  >
                    <div className="p-3">
                      <h6 className="fw-bold text-success mb-1">{a.name}</h6>
                      <p className="text-muted small mb-1">{a.email}</p>
                      {a.companyName && <p className="text-muted small mb-1">Company: {a.companyName}</p>}
                      <p className="text-muted small mb-1">Expo: {a.expoTitle}</p>
                    </div>
                    <div className="p-2 border-top d-flex justify-content-between align-items-center flex-wrap" style={{ background: "#f9f9f9" }}>
                      <span className="text-success small">Approved ✅</span>
                      <button
                        className="btn btn-outline-success btn-sm"
                        onClick={() => navigate(`/organizer/expos/${a.expoId}`)}
                      >
                        View Expo
                      </button>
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

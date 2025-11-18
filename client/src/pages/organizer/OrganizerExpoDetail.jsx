import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import OrganizerSidebar from "./OrganizerSidebar";
import OrganizerNavbar from "./OrganizerNavbar";
import API from "../../api/axios";

export default function OrganizerExpoDetails() {
  const { id } = useParams();
  const [expo, setExpo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [alert, setAlert] = useState({ message: "", type: "" });

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const showAlert = (message, type = "success") => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: "", type: "" }), 4000);
  };

  // Fetch Expo details
  const fetchExpoDetails = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/expos/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExpo(res.data);
    } catch (err) {
      console.error(err);
      showAlert("Failed to fetch expo details.", "danger");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpoDetails();
    const handleResize = () => setSidebarOpen(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [id]);

  // Approve Exhibitor
  const handleApprove = async (exhibitorId) => {
    if (!window.confirm("Approve this exhibitor request?")) return;
    setProcessing(exhibitorId);

    try {
      setExpo((prev) => {
        const newPending = prev.exhibitorRequests.filter((req) => req._id !== exhibitorId);
        const approvedExh = prev.exhibitorRequests.find((req) => req._id === exhibitorId);

        let newExhibitors;
        if (prev.exhibitors.length && prev.exhibitors[0].exhibitor) {
          newExhibitors = [...prev.exhibitors, { exhibitor: approvedExh, booths: [] }];
        } else {
          newExhibitors = [...prev.exhibitors, approvedExh];
        }

        return {
          ...prev,
          exhibitorRequests: newPending,
          exhibitors: newExhibitors,
        };
      });

      await API.put(`/expos/${id}/approve/${exhibitorId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      showAlert("Exhibitor approved successfully!", "success");
    } catch (err) {
      console.error(err);
      showAlert("Approval failed.", "danger");
      fetchExpoDetails();
    } finally {
      setProcessing("");
    }
  };

  // Reject Exhibitor
  const handleReject = async (exhibitorId) => {
    if (!window.confirm("Reject this exhibitor request?")) return;
    setProcessing(exhibitorId);

    try {
      setExpo((prev) => ({
        ...prev,
        exhibitorRequests: prev.exhibitorRequests.filter((req) => req._id !== exhibitorId),
      }));

      await API.put(`/expos/${id}/reject/${exhibitorId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      showAlert("Exhibitor rejected successfully!", "warning");
    } catch (err) {
      console.error(err);
      showAlert("Rejection failed.", "danger");
      fetchExpoDetails();
    } finally {
      setProcessing("");
    }
  };

  const isMobile = window.innerWidth < 768;

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-success" role="status"></div>
      </div>
    );

  if (!expo)
    return <div className="text-center py-5 text-muted">Expo not found.</div>;

  const approvedExhibitors = expo.exhibitors
    ?.map((e) => (e?.exhibitor ? e.exhibitor : e))
    .filter((e) => e && (e.name || e.username)) || [];

  const pendingExhibitors = expo.exhibitorRequests
    ?.filter((e) => e && (e.name || e.username)) || [];

  return (
    <div style={{ display: "flex", width: "100vw", minHeight: "100vh", background: "#f5f6fa" }}>
      {/* Sidebar */}
      <OrganizerSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Mobile overlay */}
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

      {/* Main content */}
      <div
        style={{
          flexGrow: 1,
          marginLeft: sidebarOpen && !isMobile ? 260 : 0,
          width: sidebarOpen && !isMobile ? "calc(100% - 260px)" : "100%",
          transition: "all 0.3s",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <OrganizerNavbar toggleSidebar={toggleSidebar} />

        <div className="container-fluid py-4 px-4">

          {/* Alert */}
          {alert.message && (
            <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
              {alert.message}
              <button type="button" className="btn-close" onClick={() => setAlert({ message: "", type: "" })}></button>
            </div>
          )}

          <button className="btn btn-outline-success mb-3" onClick={() => navigate(-1)}>← Back</button>

          <div className="card shadow-sm border-0 p-4 rounded-4">
            <div className="d-flex flex-wrap align-items-start gap-4">
              <img
                src={expo.image?.startsWith("http") ? expo.image : `http://localhost:5000/uploads/${expo.image}` || "https://via.placeholder.com/400x250"}
                alt={expo.title}
                style={{ width: 380, height: 240, objectFit: "cover", borderRadius: 12 }}
              />
              <div className="flex-grow-1">
                <h2 className="text-success fw-bold mb-2">{expo.title}</h2>
                <p><strong>Date:</strong> {expo.date?.slice(0, 10) || "N/A"}</p>
                <p><strong>Location:</strong> {expo.location || "N/A"}</p>
                {expo.theme && <p><strong>Theme:</strong> {expo.theme}</p>}
                <p className="mt-3"><strong>Description:</strong><br />{expo.description || "No description available."}</p>
                <div className="d-flex gap-3 mt-3 flex-wrap">
                  <span className="badge bg-success p-2">Approved Exhibitors: {approvedExhibitors.length}</span>
                  <span className="badge bg-warning text-dark p-2">Pending Requests: {pendingExhibitors.length}</span>
                </div>
              </div>
            </div>

            {/* Approved Exhibitors */}
            <div className="mt-5">
              <h5 className="text-success fw-bold mb-2">Approved Exhibitors</h5>
              {approvedExhibitors.length > 0 ? (
                <ul className="list-group mt-2">
                  {approvedExhibitors.map((exh) => (
                    <li key={exh._id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{exh.name || exh.username}</strong><br />
                        <small className="text-muted">{exh.email}</small>
                      </div>
                      <span className="badge bg-success">Approved</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-muted mt-2">No exhibitors approved yet.</p>}
            </div>

            {/* Pending Exhibitors */}
            <div className="mt-5">
              <h5 className="text-success fw-bold mb-2">Pending Exhibitor Requests ({pendingExhibitors.length})</h5>
              {pendingExhibitors.length > 0 ? (
                <ul className="list-group mt-2">
                  {pendingExhibitors.map((req) => (
                    <li key={req._id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{req.name || req.username}</strong><br />
                        <small className="text-muted">{req.email}</small>
                      </div>
                      <div className="d-flex gap-2">
                        <button className="btn btn-outline-success btn-sm" disabled={processing === req._id} onClick={() => handleApprove(req._id)}>
                          {processing === req._id ? "Processing..." : "Approve"}
                        </button>
                        <button className="btn btn-outline-danger btn-sm" disabled={processing === req._id} onClick={() => handleReject(req._id)}>
                          {processing === req._id ? "Processing..." : "Reject"}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-muted mt-2">No pending requests.</p>}
            </div>

            <div className="mt-4 border-top pt-3 text-muted small">
              <p><strong>Created By:</strong> {expo.createdBy?.name || "Organizer"}</p>
              <p><strong>Created On:</strong> {new Date(expo.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

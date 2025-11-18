import { useEffect, useState } from "react";
import OrganizerSidebar from "./OrganizerSidebar";
import OrganizerNavbar from "./OrganizerNavbar";
import API from "../../api/axios";

export default function ManageBooths() {
  const [booths, setBooths] = useState([]);
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [showForm, setShowForm] = useState(false);
  const [editingBooth, setEditingBooth] = useState(null);
  const [viewBooth, setViewBooth] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    size: "",
    description: "",
    image: null,
    expoId: "",
  });

  const token = localStorage.getItem("token");
  const isMobile = window.innerWidth < 768;

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const fetchBooths = async () => {
    setLoading(true);
    try {
      const res = await API.get("/organizer/all-booths", { headers: { Authorization: `Bearer ${token}` } });
      setBooths(res.data || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const fetchExpos = async () => {
    try {
      const res = await API.get("/organizer/expos", { headers: { Authorization: `Bearer ${token}` } });
      setExpos(res.data || []);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchBooths();
    fetchExpos();
    const handleResize = () => setSidebarOpen(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const removeBooth = async (id) => {
    if (!window.confirm("Are you sure you want to delete this booth?")) return;
    try {
      await API.delete(`/organizer/booth/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setBooths(prev => prev.filter(b => b._id !== id));
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleEdit = (booth) => {
    setEditingBooth(booth);
    setFormData({
      title: booth.title,
      size: booth.size,
      description: booth.description,
      image: null,
      expoId: booth.expo?._id || "",
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData(prev => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingBooth) return; // Only allow edit, not add

    const data = new FormData();
    data.append("title", formData.title);
    data.append("size", formData.size);
    data.append("description", formData.description);
    if (formData.expoId) data.append("expoId", formData.expoId);
    if (formData.image) data.append("image", formData.image);

    try {
      await API.put(`/organizer/booth/${editingBooth._id}`, data, { headers: { Authorization: `Bearer ${token}` } });
      setShowForm(false);
      setEditingBooth(null);
      setFormData({ title: "", size: "", description: "", image: null, expoId: "" });
      fetchBooths();
    } catch (err) { console.error("Update failed:", err); }
  };

  return (
    <div style={{ display: "flex", width: "100vw", minHeight: "100vh", background: "#f5f6fa" }}>
      <OrganizerSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      {sidebarOpen && isMobile && (
        <div onClick={toggleSidebar} style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.3)", zIndex: 1000 }} />
      )}

      <div style={{ flexGrow: 1, marginLeft: sidebarOpen && !isMobile ? 260 : 0, width: sidebarOpen && !isMobile ? "calc(100% - 260px)" : "100%", transition: "all 0.3s", display: "flex", flexDirection: "column" }}>
        <OrganizerNavbar toggleSidebar={toggleSidebar} />

        <div className="container-fluid py-4">
          <h3 className="fw-bold text-success mb-4">Manage Booths</h3>

          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-success" role="status"></div></div>
          ) : booths.length === 0 ? (
            <div className="text-muted">No booths found</div>
          ) : (
            <div className="row g-3">
              {booths.map((b) => (
                <div key={b._id} className="col-12 col-md-6 col-lg-4">
                  <div className="card p-3 shadow-sm h-100" style={{ borderRadius: "12px", transition: "transform 0.3s" }}>
                    {b.image && <img src={`http://localhost:5000/uploads/${b.image}`} alt={b.title} className="card-img-top mb-2" style={{ height: "180px", objectFit: "cover", borderRadius: "10px" }} />}
                    <h6 className="fw-bold text-success">{b.title}</h6>
                    <p className="text-muted small mb-1">{b.description}</p>
                    <p className="text-muted small mb-1"><strong>Size:</strong> {b.size || "N/A"}</p>
                    <p className="text-muted small mb-1"><strong>Expo:</strong> {b.expo?.title || "Unassigned"}</p>
                    <p className="text-muted small mb-1"><strong>Exhibitor:</strong> {b.exhibitor?.name || "N/A"} ({b.exhibitor?.email || "N/A"})</p>
                    <div className="d-flex gap-2 mt-2">
                      <button className="btn btn-outline-info btn-sm" onClick={() => setViewBooth(b)}>View</button>
                     <button className="btn btn-danger btn-sm" onClick={() => removeBooth(b._id)}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

     

      {/* View Details Modal */}
      {viewBooth && (
        <div className="modal d-block" style={{ background: "rgba(0,0,0,0.55)", padding: "2rem 0" }}>
          <div className="modal-dialog modal-dialog-centered modal-md">
            <div className="modal-content p-4" style={{ borderRadius: "22px", background: "#fff" }}>
              <h5 className="fw-bold text-info mb-3">Booth Details</h5>
              {viewBooth.image && <img src={`http://localhost:5000/uploads/${viewBooth.image}`} alt={viewBooth.title} className="img-fluid mb-3" />}
              <p><strong>Title:</strong> {viewBooth.title}</p>
              <p><strong>Description:</strong> {viewBooth.description}</p>
              <p><strong>Size:</strong> {viewBooth.size || "N/A"}</p>
              <p><strong>Expo:</strong> {viewBooth.expo?.title || "Unassigned"}</p>
              <p><strong>Exhibitor:</strong> {viewBooth.exhibitor?.name || "N/A"} ({viewBooth.exhibitor?.email || "N/A"})</p>
              <div className="d-flex justify-content-end">
                <button className="btn btn-secondary" onClick={() => setViewBooth(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

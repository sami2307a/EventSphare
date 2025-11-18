import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../../api/axios";
import ExhibitorNavbar from "../../components/ExhibitorNavbar";

export default function Booths() {
  const [booths, setBooths] = useState([]);
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBooth, setEditingBooth] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    size: "",
    description: "",
    image: null,
    expoId: "",
  });

  const token = localStorage.getItem("token");
  const { expoId } = useParams();

  const fetchBooths = async () => {
    try {
      const res = await API.get("/exhibitor/booths", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (expoId) setBooths(res.data.filter((b) => b.expo?._id === expoId));
      else setBooths(res.data);
    } catch (err) {
      console.error("Error fetching booths:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchExpos = async () => {
    try {
      const res = await API.get("/exhibitor/my-expos", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExpos(res.data);
      if (expoId) setFormData((prev) => ({ ...prev, expoId }));
    } catch (err) {
      console.error("Error fetching expos:", err);
    }
  };

  useEffect(() => {
    fetchBooths();
    fetchExpos();
  }, [expoId]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.expoId) return alert("Please select an expo for this booth.");

    const data = new FormData();
    data.append("title", formData.title);
    data.append("size", formData.size);
    data.append("description", formData.description);
    data.append("expoId", formData.expoId);
    if (formData.image) data.append("image", formData.image);

    try {
      if (editingBooth) {
        await API.put(`/exhibitor/booth/${editingBooth._id}`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await API.post("/exhibitor/booth", data, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setFormData({ title: "", size: "", description: "", image: null, expoId: expoId || "" });
      setEditingBooth(null);
      setShowForm(false);
      fetchBooths();
    } catch (err) {
      console.error("Error saving booth:", err);
    }
  };

  const handleEdit = (booth) => {
    setEditingBooth(booth);
    setFormData({
      title: booth.title,
      size: booth.size,
      description: booth.description,
      image: null,
      expoId: booth.expo?._id || expoId || "",
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this booth?")) return;
    try {
      await API.delete(`/exhibitor/booth/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchBooths();
    } catch (err) {
      console.error("Error deleting booth:", err);
    }
  };

  const renderBoothCard = (booth) => (
    <div key={booth._id} className="col-lg-4 col-md-6 mb-4">
      <div className="card border-0 shadow-lg h-100" style={{ borderRadius: "18px", overflow: "hidden" }}>
        {booth.image && (
          <img
            src={`http://localhost:5000/uploads/${booth.image}`}
            alt={booth.title}
            className="card-img-top"
            style={{ height: "200px", objectFit: "cover" }}
          />
        )}
        <div className="card-body">
          <h5 className="fw-bold text-success">{booth.title}</h5>
          <p className="text-muted small">{booth.description}</p>
          <p><strong>Size:</strong> {booth.size || "N/A"}</p>
          <p><strong>Expo:</strong> {booth.expo ? booth.expo.title : "Unassigned"}</p>
          <div className="d-flex justify-content-between">
            <button className="btn btn-sm btn-outline-success" onClick={() => handleEdit(booth)}>Edit</button>
            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(booth._id)}>Delete</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-light min-vh-100">

      {/* Hero / Full-Width Video Section */}
      <section
        className="position-relative text-center d-flex align-items-center justify-content-center"
        style={{ width: "100vw", height: "60vh", overflow: "hidden" , zIndex: 3 }}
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
            width: "100%",
            height: "100%",
            objectFit: "cover",
            zIndex: -1,
            filter: "brightness(50%)",
          }}
        >
          <source src="https://www.w3schools.com/howto/rain.mp4" type="video/mp4" />
        </video>

        <div className="text-center text-light px-3" style={{ maxWidth: "900px" }}>
          <h1 className="display-4 fw-bold mb-3">{expoId ? "Manage Booths" : "My Booths"}</h1>
          <p className="lead mb-4">
            View, add, edit or delete your booths easily.
          </p>
          {expoId && <p className="text-muted">Expo ID: {expoId}</p>}
        </div>
      </section>

      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="fw-bold text-success">{expoId ? "Manage Booth for Expo" : "My Booths"}</h3>
          <button
            className="btn btn-success shadow-sm"
            style={{ background: "linear-gradient(90deg,#2e7d32,#56ab2f)", borderRadius: "10px" }}
            onClick={() => {
              setEditingBooth(null);
              setFormData({ title: "", size: "", description: "", image: null, expoId: expoId || "" });
              setShowForm(true);
            }}
          >
            + {editingBooth ? "Edit Booth" : "Add Booth"}
          </button>
        </div>

        {/* Booth Cards */}
        <div className="row">
          {loading ? <p>Loading booths...</p> : booths.length ? booths.map(renderBoothCard) : <p className="text-center text-muted">No booths created yet.</p>}
        </div>

        {/* Modal */}
{showForm && (
  <div
    className="modal d-block"
    tabIndex="-1"
    style={{
      background: "rgba(0,0,0,0.55)",
      backdropFilter: "blur(8px)",
      overflowY: "auto",
      padding: "2rem 0",
    }}
  >
    <div className="modal-dialog modal-dialog-centered modal-lg">
      <div
        className="modal-content border-0 shadow"
        style={{
          background: "#f0fff4",
          borderRadius: "22px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
          overflow: "hidden",
          border: "1px solid #d4edda",
        }}
      >
        <div
          className="modal-header border-0"
          style={{ background: "#e8f5e9", borderBottom: "1px solid #c3e6cb" }}
        >
          <h5 className="modal-title fw-bold text-success">
            {editingBooth ? "Edit Booth" : "Add New Booth"}
          </h5>
          <button
            type="button"
            className="btn-close"
            onClick={() => setShowForm(false)}
          ></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body px-5 py-4">
            <div className="row g-3">
              {/* Form inputs */}
              <div className="col-12">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Title</label>
                  <input
                    type="text"
                    name="title"
                    className="form-control shadow-sm"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter booth title"
                    required
                    style={{ borderColor: "#a5d6a7" }}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Expo</label>
                  <select
                    name="expoId"
                    className="form-select shadow-sm"
                    value={formData.expoId}
                    onChange={handleChange}
                    required
                    disabled={!!expoId}
                    style={{ borderColor: "#a5d6a7" }}
                  >
                    <option value="">Select Expo</option>
                    {expos.map((expo) => (
                      <option key={expo._id} value={expo._id}>
                        {expo.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Size</label>
                  <input
                    type="text"
                    name="size"
                    className="form-control shadow-sm"
                    value={formData.size}
                    onChange={handleChange}
                    placeholder="e.g., 10x10 ft"
                    style={{ borderColor: "#a5d6a7" }}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Description</label>
                  <textarea
                    name="description"
                    className="form-control shadow-sm"
                    rows="4"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe your booth"
                    required
                    style={{ borderColor: "#a5d6a7" }}
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Upload Image</label>
                  <input
                    type="file"
                    name="image"
                    className="form-control shadow-sm"
                    accept="image/*"
                    onChange={handleChange}
                    style={{ borderColor: "#a5d6a7" }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer border-0 d-flex justify-content-between flex-wrap px-5 pb-4">
            <button
              type="button"
              className="btn btn-outline-secondary shadow-sm mb-2 mb-md-0"
              style={{
                borderRadius: "12px",
                minWidth: "120px",
                borderColor: "#c3e6cb",
                color: "#2e7d32",
              }}
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn shadow-sm"
              style={{
                background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                borderRadius: "12px",
                minWidth: "150px",
                color: "white",
              }}
            >
              {editingBooth ? "Update Booth" : "Create Booth"}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
)}

        
      </div>
      {/* Footer */}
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
            © {new Date().getFullYear()} <strong style={{ color: "#2e7d32" }}>EventSphere</strong> | All
            Rights Reserved
          </p>
          <small style={{ color: "#388e3c" }}>
            Empowering exhibitors through innovation and opportunity 🌱
          </small>
        </div>
      </footer>
    </div>
  );
}

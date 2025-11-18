import { useState, useEffect } from "react";
import API from "../../api/axios";
import { useNavigate, useParams } from "react-router-dom";
import OrganizerSidebar from "./OrganizerSidebar";
import OrganizerNavbar from "./OrganizerNavbar";

export default function CreateEditExpo() {
  const { id } = useParams(); // edit mode id
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    theme: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Fetch expo details if editing
  useEffect(() => {
    if (id) {
      setIsEdit(true);
      fetchExpo();
    }

    const handleResize = () => setSidebarOpen(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [id]);

  const fetchExpo = async () => {
    try {
      const res = await API.get(`/expos/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data;
      setForm({
        title: data.title || "",
        description: data.description || "",
        date: data.date ? data.date.substring(0, 10) : "",
        location: data.location || "",
        theme: data.theme || "",
      });
      if (data.image) {
        const imageUrl = data.image.startsWith("http")
          ? data.image
          : `http://localhost:5000/uploads/${data.image}`;
        setPreview(imageUrl);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to fetch expo details");
    }
  };

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle image upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      Object.keys(form).forEach((key) => formData.append(key, form[key]));
      if (imageFile) formData.append("image", imageFile);

      if (isEdit) {
        await API.put(`/expos/${id}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        alert("Expo updated successfully!");
      } else {
        await API.post("/expos", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        alert("Expo created successfully!");
      }

      navigate("/organizer/manage-expos");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Action failed!");
    } finally {
      setLoading(false);
    }
  };

  const isMobile = window.innerWidth < 768;

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <OrganizerSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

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

        <div className="container py-4" style={{ maxWidth: 1200 }}>
          <div className="card shadow-sm p-4">
            <h3 className="fw-bold text-success mb-4 text-center">
              {isEdit ? "✏️ Edit Expo" : "🧾 Create New Expo"}
            </h3>

            <form onSubmit={handleSubmit}>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Expo Title"
                required
                style={inputStyle}
              />

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Description"
                required
                rows="3"
                style={inputStyle}
              />

              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
                style={inputStyle}
              />

              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Location"
                required
                style={inputStyle}
              />

              <input
                name="theme"
                value={form.theme}
                onChange={handleChange}
                placeholder="Theme"
                style={inputStyle}
              />

              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ marginBottom: "12px" }}
              />

              {preview && (
                <img
                  src={preview}
                  alt="preview"
                  style={{
                    width: "100%",
                    height: "180px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    marginBottom: "12px",
                  }}
                />
              )}

              <button
                type="submit"
                disabled={loading}
                className={`btn ${isEdit ? "btn-primary" : "btn-success"} w-100`}
              >
                {loading ? "Processing..." : isEdit ? "Update Expo" : "Create Expo"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "12px",
  borderRadius: "6px",
  border: "1px solid #ccc",
  fontSize: "15px",
};

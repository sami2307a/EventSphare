// src/pages/organizer/OrganizerProfile.jsx
import { useEffect, useState } from "react";
import OrganizerSidebar from "./OrganizerSidebar";
import OrganizerNavbar from "./OrganizerNavbar";
import API from "../../api/axios";

export default function OrganizerProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState("");

  // ✅ Avatar states
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewAvatar, setPreviewAvatar] = useState(null);

  const token = localStorage.getItem("token");

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // ✅ Fetch organizer profile
  const fetchProfile = async () => {
    try {
      const res = await API.get("/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      setError("");
    } catch (err) {
      console.error("Fetch profile error:", err);
      setError("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    const handleResize = () => setSidebarOpen(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ✅ Handle input change
  const onChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  // ✅ Avatar preview
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreviewAvatar(URL.createObjectURL(file));
    }
  };

  // ✅ Save profile (same as Visitor)
  const save = async () => {
    try {
      setSaving(true);

      const formData = new FormData();
      formData.append("name", user.name);
      formData.append("phone", user.phone || "");
      formData.append("bio", user.bio || "");
      if (password) formData.append("password", password);
      if (avatarFile) formData.append("avatar", avatarFile);

      const res = await API.put("/users/me", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUser(res.data);
      setPassword("");
      setAvatarFile(null);
      setPreviewAvatar(null);

      alert("Profile updated!");
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const isMobile = window.innerWidth < 768;

  return (
    <div style={{ display: "flex", width: "100vw", minHeight: "100vh", background: "#f5f6fa" }}>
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

        <div className="container-fluid py-4">
          <h3 className="fw-bold text-success mb-4">My Profile</h3>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-success"></div>
            </div>
          ) : error ? (
            <p className="text-danger text-center">{error}</p>
          ) : user ? (
            <div className="row g-4">
              {/* ===== Left card (Avatar section) ===== */}
              <div className="col-12 col-md-5 col-lg-4">
                <div className="card p-4 shadow-sm h-100" style={{ borderRadius: "12px" }}>
                  <div className="text-center">
                    <img
                      src={
                        previewAvatar
                          ? previewAvatar
                          : user.avatar
                          ? `http://localhost:5000${user.avatar}`
                          : "https://via.placeholder.com/150"
                      }
                      alt="avatar"
                      style={{
                        width: 150,
                        height: 150,
                        objectFit: "cover",
                        borderRadius: "50%",
                      }}
                    />
                  </div>

                  <h5 className="fw-bold text-success text-center mt-3">{user.name}</h5>
                  <p className="text-center mb-1"><strong>Email:</strong> {user.email}</p>

                  <input
                    type="file"
                    accept="image/*"
                    className="form-control mt-3"
                    onChange={handleAvatarChange}
                  />

                  <div className="mt-4 text-center border-top pt-2 text-muted small">
                    <p><strong>Joined:</strong> {new Date(user.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* ===== Right side form ===== */}
              <div className="col-12 col-md-7 col-lg-8">
                <div className="card p-4 shadow-sm h-100" style={{ borderRadius: "12px" }}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Full Name</label>
                    <input
                      name="name"
                      value={user.name}
                      onChange={onChange}
                      className="form-control shadow-sm"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Phone</label>
                    <input
                      name="phone"
                      value={user.phone || ""}
                      onChange={onChange}
                      className="form-control shadow-sm"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Bio</label>
                    <textarea
                      name="bio"
                      value={user.bio || ""}
                      rows={3}
                      onChange={onChange}
                      className="form-control shadow-sm"
                    ></textarea>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Change Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="form-control shadow-sm"
                    />
                  </div>

                  <div className="text-end">
                    <button
                      className="btn btn-success"
                      onClick={save}
                      disabled={saving}
                      style={{
                        background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                        borderRadius: "12px",
                        padding: "10px 30px",
                        fontWeight: 600,
                      }}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted">Profile not found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

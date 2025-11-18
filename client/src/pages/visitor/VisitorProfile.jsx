import { useEffect, useState } from "react";
import API from "../../api/axios";
import VisitorNavbar from "./VisitorNavbar";
import Footer from "../../components/Footer";

export default function VisitorProfile() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : {};
  });

  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);

  // ✅ NEW — preview state
  const [previewAvatar, setPreviewAvatar] = useState(null);

  const token = localStorage.getItem("token");

  // ✅ Fetch fresh user details
  useEffect(() => {
    const load = async () => {
      if (!token) return;

      try {
        const { data } = await API.get("/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
      } catch (err) {
        console.log("GET /me error:", err);
      }
    };

    load();
  }, [token]);

  // ✅ Input change
  const onChange = (e) =>
    setUser({ ...user, [e.target.name]: e.target.value });

  // ✅ Image preview without overwriting original avatar
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreviewAvatar(URL.createObjectURL(file)); // ✅ only preview
    }
  };

  // ✅ Save profile
  const save = async () => {
    if (!user.name) return alert("Name is required!");

    try {
      setSaving(true);

      const formData = new FormData();
      formData.append("name", user.name);
      formData.append("phone", user.phone || "");
      formData.append("bio", user.bio || "");
      if (password) formData.append("password", password);
      if (avatarFile) formData.append("avatar", avatarFile);

      const { data } = await API.put("/users/me", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setUser(data);
      localStorage.setItem("user", JSON.stringify(data));

      setPassword("");
      setAvatarFile(null);
      setPreviewAvatar(null); // ✅ clear preview after saving

      alert("Profile updated!");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-vh-100 bg-light" style={{ overflowX: "hidden" }}>
      {/* Hero */}
      <section
        className="position-relative d-flex justify-content-center align-items-center text-center text-light"
        style={{ minHeight: "70vh", width: "100vw", paddingTop: "70px", overflow: "hidden" }}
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

        <div className="position-absolute w-100 h-100" style={{ background: "rgba(0,0,0,0.45)", zIndex: -1 }} />

        <div
          className="p-5 rounded shadow-lg"
          style={{
            background: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(12px)",
            maxWidth: "800px",
            color: "#fff",
          }}
        >
          <h1 className="display-4 fw-bold mb-3">
            Hello, {user.name || "Visitor"} 👋
          </h1>
          <p className="lead mb-4">Manage your profile details.</p>
        </div>
      </section>

      {/* Profile */}
      <section className="container-fluid px-4 py-5">
        <h2 className="fw-bold text-success mb-3">My Profile</h2>
        <p className="text-muted mb-4">Update your information below.</p>

        <div className="row g-4">
          {/* Avatar */}
          <div className="col-lg-4 col-md-5 col-12">
            <div className="card shadow-lg rounded h-100 text-center p-4">
              <img
                src={
                  previewAvatar
                    ? previewAvatar
                    : user.avatar
                    ? `http://localhost:5000${user.avatar}`
                    : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTo0WeqO2Wp-Q5SdztFjtST0SdW9lkAGJafdQ&s"
                }
                alt="avatar"
                style={{
                  width: 150,
                  height: 150,
                  borderRadius: 12,
                  objectFit: "cover",
                  marginBottom: 10,
                }}
              />

              <h5 className="mt-2 fw-bold">{user.name}</h5>
              <small className="text-muted">{user.email}</small>

              <input
                type="file"
                accept="image/*"
                className="form-control mt-3"
                onChange={handleAvatarChange}
              />
            </div>
          </div>

          {/* Form */}
          <div className="col-lg-8 col-md-7 col-12">
            <div className="card shadow-lg rounded h-100 p-4">
              <div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Full Name</label>
                  <input
                    name="name"
                    value={user.name || ""}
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
                  <label className="form-label fw-semibold">About</label>
                  <textarea
                    name="bio"
                    value={user.bio || ""}
                    onChange={onChange}
                    rows={3}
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
              </div>

              <div className="d-flex justify-content-end mt-3">
                <button
                  className="btn btn-success shadow-sm"
                  disabled={saving}
                  onClick={save}
                  style={{
                    background: "linear-gradient(90deg,#2e7d32,#56ab2f)",
                    borderRadius: 14,
                    padding: "12px 30px",
                    fontWeight: 600,
                  }}
                >
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

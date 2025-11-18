import { useEffect, useState } from "react";
import ExhibitorNavbar from "../../components/ExhibitorNavbar";
import API from "../../api/axios";

export default function ExhibitorProfile() {
  const [profile, setProfile] = useState({
    companyName: "",
    contactEmail: "",
    contactPhone: "",
    description: "",
    logo: "",
  });

  const [logoFile, setLogoFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get("/exhibitor/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setProfile(res.data);

      // ✅ Correct preview path
      if (res.data.logo) {
        setPreview(
          res.data.logo.startsWith("http")
            ? res.data.logo
            : `http://localhost:5000/uploads/logos/${res.data.logo}`
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || "Error loading profile");
    } finally {
      setLoading(false);
    }
  };

  const handleLogo = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const saveProfile = async () => {
    try {
      setSaving(true);

      const formData = new FormData();
      formData.append("companyName", profile.companyName);
      formData.append("contactEmail", profile.contactEmail);
      formData.append("contactPhone", profile.contactPhone);
      formData.append("description", profile.description);
      if (logoFile) formData.append("logo", logoFile);

      await API.put("/exhibitor/profile", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert("✅ Profile updated!");
      fetchProfile();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        Loading...
      </div>
    );

  return (
    <div className="min-vh-100 bg-light" style={{ overflowX: "hidden" }}>
      {/* ✅ Hero Section - Same as Visitor */}
      <section
        className="position-relative d-flex justify-content-center align-items-center text-center text-light"
        style={{ minHeight: "70vh", width: "100vw", overflow: "hidden" }}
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
          className="p-5 rounded shadow-lg"
          style={{
            background: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(12px)",
            maxWidth: "800px",
          }}
        >
          <h1 className="display-4 fw-bold mb-3">Exhibitor Profile</h1>
          <p className="lead">Manage your business details & branding.</p>
        </div>
      </section>

      {/* ✅ Profile Section */}
      <section className="container-fluid px-4 py-5">
        <h2 className="fw-bold text-success mb-3">My Profile</h2>
        <p className="text-muted mb-4">Update your exhibitor information below.</p>

        <div className="row g-4">
          {/* ✅ Logo Upload (Styled like avatar) */}
          <div className="col-lg-4 col-md-5 col-12">
            <div className="card shadow-lg rounded h-100 text-center p-4">
              <img
                src={
                  preview ||
                  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTo0WeqO2Wp-Q5SdztFjtST0SdW9lkAGJafdQ&s"
                }
                alt="logo"
                style={{
                  width: 150,
                  height: 150,
                  borderRadius: 12,
                  objectFit: "cover",
                  marginBottom: 10,
                }}
              />

              <h5 className="mt-2 fw-bold">{profile.companyName || "Your Company"}</h5>
              <small className="text-muted">{profile.contactEmail}</small>

              <input
                type="file"
                accept="image/*"
                className="form-control mt-3"
                onChange={handleLogo}
              />
            </div>
          </div>

          {/* ✅ Form Fields */}
          <div className="col-lg-8 col-md-7 col-12">
            <div className="card shadow-lg rounded h-100 p-4">

              <div className="mb-3">
                <label className="form-label fw-semibold">Company Name</label>
                <input
                  value={profile.companyName}
                  onChange={(e) =>
                    setProfile({ ...profile, companyName: e.target.value })
                  }
                  className="form-control shadow-sm"
                />
              </div>

              <div className="mb-3 row">
                <div className="col">
                  <label className="form-label fw-semibold">Email</label>
                  <input
                    value={profile.contactEmail}
                    onChange={(e) =>
                      setProfile({ ...profile, contactEmail: e.target.value })
                    }
                    className="form-control shadow-sm"
                  />
                </div>

                <div className="col">
                  <label className="form-label fw-semibold">Phone</label>
                  <input
                    value={profile.contactPhone}
                    onChange={(e) =>
                      setProfile({ ...profile, contactPhone: e.target.value })
                    }
                    className="form-control shadow-sm"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Description</label>
                <textarea
                  rows={3}
                  value={profile.description}
                  onChange={(e) =>
                    setProfile({ ...profile, description: e.target.value })
                  }
                  className="form-control shadow-sm"
                ></textarea>
              </div>

              <div className="d-flex justify-content-end mt-3">
                <button
                  className="btn btn-success shadow-sm"
                  disabled={saving}
                  onClick={saveProfile}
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

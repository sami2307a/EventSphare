import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import OrganizerSidebar from "./OrganizerSidebar";
import OrganizerNavbar from "./OrganizerNavbar";
import API from "../../api/axios";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function OrganizerDashboard() {
  const [stats, setStats] = useState({ expos: 0, exhibitors: 0, visitors: 0, booths: 0 });
  const [recent, setRecent] = useState([]);
  const [chartData, setChartData] = useState({});
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768); // Auto open on desktop
  const token = localStorage.getItem("token");

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await API.get("/organizer/stats", { headers: { Authorization: `Bearer ${token}` } });
        setStats(res.data);
        setChartData({
          labels: ["Expos", "Exhibitors", "Visitors", "Booths"],
          datasets: [
            {
              label: "Statistics",
              data: [res.data.expos, res.data.exhibitors, res.data.visitors, res.data.booths],
              backgroundColor: ["#43e97b", "#fa709a", "#30cfd0", "#ff0844"],
            },
          ],
        });
      } catch (err) {
        console.error(err);
      }

      try {
        const r = await API.get("/expos?limit=6", { headers: { Authorization: `Bearer ${token}` } });
        setRecent(r.data.data || r.data || []);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();

    const handleResize = () => {
      if (window.innerWidth >= 768) setSidebarOpen(true);
      if (window.innerWidth < 768) setSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [token]);

  const cards = [
    { label: "Total Expos", value: stats.expos, emoji: "🎪", color: "linear-gradient(135deg,#43e97b,#38f9d7)" },
    { label: "Approved Exhibitors", value: stats.exhibitors, emoji: "🏢", color: "linear-gradient(135deg,#fa709a,#fee140)" },
    { label: "Registered Visitors", value: stats.visitors, emoji: "👥", color: "linear-gradient(135deg,#30cfd0,#330867)" },
    { label: "Booths", value: stats.booths, emoji: "🧱", color: "linear-gradient(135deg,#ff0844,#ffb199)" },
  ];

  const isMobile = window.innerWidth < 768;

  return (
    <div style={{ display: "flex", width: "100vw", minHeight: "100vh", background: "#f5f6fa" }}>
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
        }}
      >
        {/* Navbar */}
        <OrganizerNavbar toggleSidebar={toggleSidebar} />

        <main style={{ flex: 1, marginTop: 70, padding: "20px 40px", width: "100%" }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30, flexWrap: "wrap" }}>
            <h2 style={{ color: "#27ae60", fontWeight: "700" }}>Dashboard Overview</h2>
            <Link to="/organizer/create" className="btn btn-success shadow-sm">
              + Create Expo
            </Link>
          </div>

          {/* Stats Cards */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 20, marginBottom: 40 }}>
            {cards.map((c) => (
              <div
                key={c.label}
                style={{
                  flex: "1 1 22%",
                  minWidth: 220,
                  background: c.color,
                  borderRadius: 14,
                  padding: 25,
                  color: "white",
                  textAlign: "center",
                  boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
                  transition: "all 0.3s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-8px)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
              >
                <div style={{ fontSize: 50 }}>{c.emoji}</div>
                <h3 style={{ marginTop: 10, fontWeight: 700 }}>{c.value}</h3>
                <div>{c.label}</div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 30, marginBottom: 50 }}>
            <div
              style={{
                flex: "1 1 45%",
                minWidth: 300,
                background: "white",
                padding: 20,
                borderRadius: 14,
                boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
              }}
            >
              <h5 style={{ color: "#27ae60", fontWeight: 700, marginBottom: 20 }}>Overview Chart</h5>
              {chartData.datasets ? <Bar data={chartData} /> : "Loading..."}
            </div>

            <div
              style={{
                flex: "1 1 45%",
                minWidth: 300,
                background: "white",
                padding: 20,
                borderRadius: 14,
                boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
              }}
            >
              <h5 style={{ color: "#27ae60", fontWeight: 700, marginBottom: 20 }}>Visitors vs Exhibitors</h5>
              {chartData.datasets ? (
                <Pie
                  data={{
                    labels: ["Exhibitors", "Visitors"],
                    datasets: [
                      {
                        label: "Count",
                        data: [stats.exhibitors, stats.visitors],
                        backgroundColor: ["#fa709a", "#30cfd0"],
                      },
                    ],
                  }}
                />
              ) : (
                "Loading..."
              )}
            </div>
          </div>

          {/* Recent Expos */}
          <div style={{ marginTop: 50 }}>
            <h3 style={{ color: "#27ae60", fontWeight: 700, marginBottom: 20 }}>Recent Expos</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
              {recent.length ? (
                recent.map((expo) => (
                  <div
                    key={expo._id}
                    style={{
                      flex: "1 1 30%",
                      minWidth: 300,
                      background: "white",
                      borderRadius: 14,
                      boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
                      overflow: "hidden",
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "center",
                      transition: "all 0.3s",
                      cursor: "pointer",
                    }}
                  >
                    <img
                      src={
                        expo.image
                          ? expo.image.startsWith("http")
                            ? expo.image
                            : `http://localhost:5000/uploads/${expo.image}`
                          : "https://via.placeholder.com/140x80"
                      }
                      alt={expo.title}
                      style={{ width: 140, height: 80, objectFit: "cover", borderRadius: 8, margin: 10 }}
                    />
                    <div style={{ flex: 1, padding: "10px 15px" }}>
                      <h6 style={{ color: "#27ae60", fontWeight: 700 }}>{expo.title}</h6>
                      <p style={{ color: "#7f8c8d", fontSize: 14 }}>{expo.description?.slice(0, 120)}...</p>
                      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                        <Link
                          to={`/organizer/editexpo/${expo._id}`}
                          className="btn btn-outline-success btn-sm"
                          style={{ flex: 1 }}
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/organizer/expos/${expo._id}`}
                          className="btn btn-success btn-sm"
                          style={{ flex: 1 }}
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: "#7f8c8d" }}>No expos yet</div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

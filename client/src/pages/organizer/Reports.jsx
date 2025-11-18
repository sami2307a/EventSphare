import { useEffect, useState } from "react";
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

export default function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1); // current month
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const token = localStorage.getItem("token");

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const fetchReport = async (month) => {
    setLoading(true);
    try {
      const res = await API.get(`/organizer/reports/summary?month=${month}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReport(res.data || null);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReport(month);

    const handleResize = () => setSidebarOpen(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [month]);

  const isMobile = window.innerWidth < 768;

  const barData = report
    ? {
        labels: ["Expos", "Visitors", "Exhibitors", "Booths"],
        datasets: [
          {
            label: "This Month",
            data: [report.expos, report.visitors, report.exhibitors, report.booths],
            backgroundColor: ["#43e97b", "#fa709a", "#30cfd0", "#ff0844"],
          },
        ],
      }
    : null;

  const pieData = report
    ? {
        labels: ["Exhibitors", "Visitors"],
        datasets: [
          {
            data: [report.exhibitors, report.visitors],
            backgroundColor: ["#fa709a", "#30cfd0"],
          },
        ],
      }
    : null;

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
          <h3 className="fw-bold text-success mb-4">Reports & Analytics</h3>

          {/* Month Selector */}
          <div className="mb-4 d-flex align-items-center gap-3">
            <label className="fw-semibold mb-0">Select Month:</label>
            <select
              className="form-select w-auto"
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value))}
            >
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(0, i).toLocaleString("default", { month: "long" })}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-success" role="status"></div>
            </div>
          ) : !report ? (
            <div className="text-muted">No report data available</div>
          ) : (
            <>
              {/* Stats Cards */}
              <div className="row g-4 mb-5">
                {[
                  { label: "Expos", value: report.expos },
                  { label: "Visitors", value: report.visitors },
                  { label: "Exhibitors", value: report.exhibitors },
                  { label: "Booths", value: report.booths },
                ].map((item) => (
                  <div key={item.label} className="col-6 col-md-3">
                    <div
                      className="p-4 bg-white rounded shadow-sm text-center"
                      style={{ transition: "transform 0.3s", cursor: "pointer" }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-5px)")}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
                    >
                      <h4 className="text-success mb-2">{item.value}</h4>
                      <small className="text-muted">{item.label}</small>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="row g-4">
                <div className="col-lg-6">
                  <div className="card p-3 shadow-sm">
                    <h5 className="fw-bold text-success mb-3">Overview Chart</h5>
                    {barData ? <Bar data={barData} /> : "No data"}
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="card p-3 shadow-sm">
                    <h5 className="fw-bold text-success mb-3">Visitors vs Exhibitors</h5>
                    {pieData ? <Pie data={pieData} /> : "No data"}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import OrganizerSidebar from "./OrganizerSidebar";
import OrganizerNavbar from "./OrganizerNavbar";

export default function OrganizerLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);

    // Automatically close sidebar on mobile resize
    if (windowWidth >= 768) setSidebarOpen(true);

    return () => window.removeEventListener("resize", handleResize);
  }, [windowWidth]);

  const isMobile = windowWidth < 768;

  return (
    <div style={{ display: "flex" }}>
      <OrganizerSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      <div
        style={{
          flex: 1,
          marginLeft: !isMobile && sidebarOpen ? 260 : 0,
          transition: "margin-left 0.3s",
        }}
      >
        <OrganizerNavbar toggleSidebar={toggleSidebar} />
        <main>{children}</main>
      </div>
    </div>
  );
}

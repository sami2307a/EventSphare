import React from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import ProtectedRoute from "./components/protectedRoute";

// Common Pages
import LandingPage from "./pages/LandingPage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import RoleSelect from "./pages/RoleSelect";

// Visitor Pages
import VisitorDashboard from "./pages/visitor/VisitorDashboard";
import ExploreExpos from "./pages/visitor/ExploreExpos";
import ExpoDetails from "./pages/visitor/ExpoDetails";
import MySchedule from "./pages/visitor/MySchedule";
import VisitorProfile from "./pages/visitor/VisitorProfile";
import VisitorMessages from "./pages/visitor/Messages";
import VisitorNavbar from "./pages/visitor/VisitorNavbar";

// Exhibitor Pages
import ExhibitorDashboard from "./pages/exhibitor/ExhibitorDashboard";
import MyExpos from "./pages/exhibitor/MyExpos";
import Booths from "./pages/exhibitor/Booths";
import Profile from "./pages/exhibitor/Profile";
import ExhibitorNavbar from "./components/ExhibitorNavbar";
import AvailableExpos from "./pages/exhibitor/AvailabalExpos";
import ExhibitorExpoDetail from "./pages/exhibitor/ExhibitorExpoDetail";


import OrganizerDashboard from "./pages/organizer/OrganizerDashboard";
import ManageExpos from "./pages/organizer/ManageExpos";
import ManageExhibitors from "./pages/organizer/ManageExhibitors";
import ManageBooths from "./pages/organizer/ManageBooths";
import Reports from "./pages/organizer/Reports";
import CreateEditExpo from "./pages/organizer/CreateExpo";
import OrganizerExpoDetails from "./pages/organizer/OrganizerExpoDetail";
import OrganizerProfile from "./pages/organizer/OrganizerProfile";

function AppContent() {
  const location = useLocation();
  const path = location.pathname;

  // Hide navbar on public/auth pages
  const noNavbarRoutes = ["/", "/login", "/register", "/roleselect"];
  const hideNavbar = noNavbarRoutes.includes(path);

  // Determine which navbar to show
  const isVisitorRoute = path.startsWith("/visitor");
  const isExhibitorRoute = path.startsWith("/exhibitor");

  return (
    <>
      {/* Show correct navbar */}
      {!hideNavbar && (
        <>
          {isVisitorRoute && <VisitorNavbar />}
          {isExhibitorRoute && <ExhibitorNavbar />}
        </>
      )}

      <Routes>
        {/* 🌍 Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/roleselect" element={<RoleSelect />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* 👥 Visitor Routes */}
        <Route path="/visitor" element={<VisitorDashboard />} />
        <Route path="/visitor/explore" element={<ExploreExpos />} />
        <Route path="/visitor/expo/:id" element={<ExpoDetails />} />
        <Route path="/visitor/schedule" element={<MySchedule />} />
        <Route path="/visitor/profile" element={<VisitorProfile />} />
        <Route path="/visitor/messages" element={<VisitorMessages />} />

        {/* 🏢 Exhibitor Routes */}
        <Route path="/exhibitor" element={<ExhibitorDashboard />} />
        <Route path="/exhibitor/my-expos" element={<MyExpos />} />
        <Route path="/exhibitor/booths" element={<Booths />} />
        <Route path="/exhibitor/available" element={<AvailableExpos />} />
        <Route path="/exhibitor/expo/:id" element={<ExhibitorExpoDetail />} />
        <Route path="/exhibitor/expo/:id/managebooth" element={<Booths />} />
        <Route path="/exhibitor/profile" element={<Profile />} />

        {/* Organizer Routes */}
<Route path="/organizer/dashboard" element={<OrganizerDashboard />} />
<Route path="/organizer/manage-expos" element={<ManageExpos />} />
<Route path="/organizer/exhibitors" element={<ManageExhibitors />} />
<Route path="/organizer/booths" element={<ManageBooths />} />
<Route path="/organizer/reports" element={<Reports />} />
<Route path="/organizer/profile" element={<OrganizerProfile/>}/>

<Route
  path="/organizer/create"
  element={
    <ProtectedRoute allowedRoles={["admin", "organizer", "exhibitor"]}>
      <CreateEditExpo />
    </ProtectedRoute>
  }
/>
<Route
  path="/organizer/editexpo/:id"
  element={
    <ProtectedRoute allowedRoles={["admin", "organizer", "exhibitor"]}>
      <CreateEditExpo />
    </ProtectedRoute>
  }
/>
<Route path="/organizer/expos/:id" element={<OrganizerExpoDetails />} /> 
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

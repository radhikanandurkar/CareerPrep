import { Routes, Route, Outlet } from "react-router-dom";

import Navbar from "./components/layout/Navbar.jsx";
import Footer from "./components/layout/Footer.jsx";
import AppShell from "./components/layout/AppShell.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import AdminRoute from "./routes/AdminRoute.jsx";
import { navItems } from "./components/layout/navItems.js";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Placeholder from "./pages/Placeholder.jsx";
import NotFound from "./pages/NotFound.jsx";
import CompanyList from "./pages/companies/CompanyList.jsx";
import CompanyDetails from "./pages/companies/CompanyDetails.jsx";
import AptitudeHome from "./pages/aptitude/AptitudeHome.jsx";
import AptitudeTest from "./pages/aptitude/AptitudeTest.jsx";
import AptitudeResult from "./pages/aptitude/AptitudeResult.jsx";
import CodingHome from "./pages/coding/CodingHome.jsx";
import CodingProblemDetails from "./pages/coding/CodingProblemDetails.jsx";
import MockInterview from "./pages/mock-interview/MockInterview.jsx";
import ResumeBuilder from "./pages/resume/ResumeBuilder.jsx";
import Progress from "./pages/Progress.jsx";
import Profile from "./pages/Profile.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";

// Marketing/auth chrome: top navbar + footer
const PublicLayout = () => (
  <div className="d-flex flex-column min-vh-100">
    <Navbar />
    <main className="flex-grow-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

// Copy for the sidebar sections that don't have a real page yet
const placeholderCopy = {
  "/companies": {
    icon: "bi-building",
    description: "Browse the companies visiting your campus and track every application status.",
  },
  "/profile": {
    icon: "bi-person-circle",
    description: "Manage your account details, college info and preferences.",
  },
};

function App() {
  return (
    <Routes>
      {/* Public / marketing pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Authenticated app — sidebar + topbar shell */}
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/companies" element={<CompanyList />} />
        <Route path="/companies/:id" element={<CompanyDetails />} />
        <Route path="/aptitude" element={<AptitudeHome />} />
        <Route path="/aptitude/test/:id" element={<AptitudeTest />} />
        <Route path="/aptitude/test/:id/result" element={<AptitudeResult />} />
        <Route path="/coding" element={<CodingHome />} />
        <Route path="/coding/:id" element={<CodingProblemDetails />} />
        <Route path="/mock-interview" element={<MockInterview />} />
        <Route path="/resume" element={<ResumeBuilder />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/profile" element={<Profile />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        {navItems
          .filter(
            (item) =>
              ![
                "/dashboard",
                "/companies",
                "/aptitude",
                "/coding",
                "/mock-interview",
                "/resume",
                "/progress",
                "/profile",
                "/admin",
              ].includes(item.path)
          )
          .map((item) => (
            <Route
              key={item.path}
              path={item.path}
              element={
                <Placeholder
                  title={item.label}
                  icon={placeholderCopy[item.path]?.icon || item.icon}
                  description={placeholderCopy[item.path]?.description || ""}
                />
              }
            />
          ))}
      </Route>
    </Routes>
  );
}

export default App;

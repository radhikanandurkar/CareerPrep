import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
// Bootstrap core (no Tailwind used anywhere in this project)
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

// CareerPrep custom design tokens (layered on top of Bootstrap)
import "./styles/theme.css";
import "./styles/navigation.css";
import "./styles/companies.css";
import "./styles/dashboard.css";
import "./styles/aptitude.css";
import "./styles/coding.css";
import "./styles/mock-interview.css";
import "./styles/resume.css";
import "./styles/profile.css";
import "./styles/admin.css";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </HashRouter>
  </React.StrictMode>
);


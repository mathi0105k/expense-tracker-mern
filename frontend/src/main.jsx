import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

// Import main application
import App from "./App";

// Import authentication provider
import { AuthProvider } from "./context/AuthContext";

// Import global stylesheet
import "./index.css";

// Initialize React application
ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
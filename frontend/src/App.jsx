import {
  Routes,
  Route,
  Navigate,
  Outlet
} from "react-router-dom";

// Import components
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Import pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budget from "./pages/Budget";

// Protected application layout
const ProtectedLayout = () => {
  return (
    <ProtectedRoute>
      <div className="app-layout">
        <Navbar />

        <div className="app-content">
          <Outlet />
        </div>

        <footer className="app-footer">
          <p>
            &copy; {new Date().getFullYear()} Expense Tracker.
            All rights reserved.
          </p>

          <p>
            Manage your money. Build a better future.
          </p>
        </footer>
      </div>
    </ProtectedRoute>
  );
};

// Main application
const App = () => {
  return (
    <Routes>

      {/* Default route */}
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      {/* Public routes */}
      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      {/* Protected routes */}
      <Route element={<ProtectedLayout />}>

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/transactions"
          element={<Transactions />}
        />

        <Route
          path="/budget"
          element={<Budget />}
        />

      </Route>

      {/* Invalid URL redirect */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
};

export default App;
import { Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  // Wait until authentication is verified
  if (loading) {
    return (
      <div className="loading-screen" role="status">
        <LoaderCircle
          size={40}
          className="spinner"
          aria-hidden="true"
        />
        <p>Loading your account...</p>
      </div>
    );
  }

  // Redirect unauthorized users
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Allow authenticated users
  return children;
};

export default ProtectedRoute;
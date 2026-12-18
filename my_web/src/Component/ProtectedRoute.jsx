import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/contexts";

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status" />
        <p className="mt-3 text-secondary">Verifying your session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="container py-5">
        <div className="luxe-panel text-center mx-auto" style={{ maxWidth: "520px" }}>
          <h2 className="mb-2">Admin Access Required</h2>
          <p className="text-secondary mb-0">
            This dashboard is restricted to LUXE JEWELS administrators.
          </p>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;

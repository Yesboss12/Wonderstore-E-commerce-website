import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export default function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, isLoadingProfile, role } = useSelector(state => state.auth);
  const location = useLocation();

  if (isLoadingProfile) {
    return <p className="info-banner">Checking access...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requiredRole && role !== requiredRole) {
    return (
      <section className="card status-card">
        <p className="eyebrow">Access restricted</p>
        <h2>Admin access required</h2>
        <p>You are signed in, but your account does not have permission to view this page.</p>
      </section>
    );
  }

  return children;
}

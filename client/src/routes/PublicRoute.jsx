import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLE_HOME } from "../utils/constants.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";

/**
 * Redirects already-authenticated users away from public pages
 * (login / register) to their role home.
 */
const PublicRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <LoadingSpinner message="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={ROLE_HOME[user.role] || "/"} replace />;
  }

  return children;
};

export default PublicRoute;

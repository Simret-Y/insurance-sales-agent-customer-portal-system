import { Navigate } from "react-router-dom";
import { getUser } from "../utils/auth";

const RoleRoute = ({ allowedRoles, children }) => {
  const user = getUser();

  // Not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Safety check
  if (!allowedRoles || !Array.isArray(allowedRoles)) {
    return <Navigate to="/login" replace />;
  }

  // Role check
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default RoleRoute;

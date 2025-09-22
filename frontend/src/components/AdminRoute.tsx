import React from "react";
import { Navigate } from "react-router-dom";
import { useAdmin } from "../contexts/AdminContext";

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { isAdmin } = useAdmin();

  return isAdmin ? <>{children}</> : <Navigate to="/admin/login" replace />;
};

export default AdminRoute;

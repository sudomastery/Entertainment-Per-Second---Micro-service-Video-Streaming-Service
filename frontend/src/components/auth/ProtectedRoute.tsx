import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";

interface Props {
  children?: React.ReactNode;
}

export default function ProtectedRoute({ children }: Props) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Used as a layout route (<Route element={<ProtectedRoute />}>)
  // OR as a wrapper (<ProtectedRoute><Component /></ProtectedRoute>)
  return <>{children ?? <Outlet />}</>;
}

import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import { Spinner } from "@/components/ui/Spinner";

export function RoleRoute({ allow = [] }) {
  const { role, loading, isAuthenticated } = useAuth();
  const isAllowed = isAuthenticated && allow.includes(role);

  useEffect(() => {
    if (!loading && isAuthenticated && !isAllowed) {
      toast.error("Access denied");
    }
  }, [loading, isAuthenticated, isAllowed]);

  if (loading) {
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAllowed) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

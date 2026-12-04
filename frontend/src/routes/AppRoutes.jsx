import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { RoleRoute } from "@/routes/RoleRoute";
import { Login } from "@/pages/Login";
import { Register } from "@/pages/Register";

function HomePlaceholder() {
  return (
    <div style={{ padding: "32px 20px", maxWidth: 960, margin: "0 auto" }}>
      <h1>Welcome to TradeMint</h1>
      <p style={{ color: "var(--text-muted)", marginTop: 8 }}>
        Phase B Auth is active. Product catalog comes in Phase D.
      </p>
    </div>
  );
}

function SellerPlaceholder() {
  return (
    <div style={{ padding: "32px 20px", maxWidth: 960, margin: "0 auto" }}>
      <h1>Seller Dashboard</h1>
      <p style={{ color: "var(--text-muted)", marginTop: 8 }}>
        Only SELLER accounts can view this route.
      </p>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePlaceholder />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allow={["SELLER"]} />}>
          <Route path="/seller" element={<SellerPlaceholder />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

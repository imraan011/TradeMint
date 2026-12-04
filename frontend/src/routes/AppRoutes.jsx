import { Route, Routes } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { RoleRoute } from "@/routes/RoleRoute";
import { Login } from "@/pages/Login";
import { Register } from "@/pages/Register";

function StubPage({ title, note }) {
  return (
    <div style={{ padding: "24px 0" }}>
      <h1>{title}</h1>
      <p style={{ color: "var(--text-muted)", marginTop: 8 }}>{note}</p>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route
          path="/"
          element={<StubPage title="TradeMint Home" note="Product catalog will be added in Phase D." />}
        />
        <Route
          path="/products"
          element={<StubPage title="Products" note="Product listing & filters will be added in Phase D." />}
        />
        <Route
          path="/products/:id"
          element={<StubPage title="Product Detail" note="Product details will be added in Phase E." />}
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route
            path="/cart"
            element={<StubPage title="Cart" note="Shopping cart will be added in Phase F." />}
          />
          <Route
            path="/checkout"
            element={<StubPage title="Checkout" note="Checkout flow will be added in Phase H." />}
          />
          <Route
            path="/payment/result"
            element={<StubPage title="Payment Result" note="Payment verification will be added in Phase I." />}
          />
          <Route
            path="/orders"
            element={<StubPage title="My Orders" note="Order history will be added in Phase J." />}
          />
          <Route
            path="/orders/:id"
            element={<StubPage title="Order Detail" note="Order details will be added in Phase J." />}
          />
          <Route
            path="/profile"
            element={<StubPage title="Profile & Addresses" note="Profile management will be added in Phase G." />}
          />

          <Route element={<RoleRoute allow={["SELLER"]} />}>
            <Route
              path="/seller"
              element={<StubPage title="Seller Dashboard" note="Seller metrics will be added in Phase L." />}
            />
            <Route
              path="/seller/orders"
              element={<StubPage title="Seller Orders" note="Seller orders will be added in Phase L." />}
            />
            <Route
              path="/seller/products"
              element={<StubPage title="Seller Products" note="Seller inventory will be added in Phase L." />}
            />
            <Route
              path="/seller/products/new"
              element={<StubPage title="New Product" note="Product creation will be added in Phase L." />}
            />
            <Route
              path="/seller/products/:id/edit"
              element={<StubPage title="Edit Product" note="Product editing will be added in Phase L." />}
            />
          </Route>
        </Route>

        <Route
          path="*"
          element={<StubPage title="404 — Page not found" note="The page you requested does not exist." />}
        />
      </Route>
    </Routes>
  );
}

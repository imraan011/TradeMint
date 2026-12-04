import { Route, Routes } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SellerLayout } from "@/components/layout/SellerLayout";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { RoleRoute } from "@/routes/RoleRoute";
import { Home } from "@/pages/Home";
import { ProductList } from "@/pages/ProductList";
import { ProductDetail } from "@/pages/ProductDetail";
import { Cart } from "@/pages/Cart";
import { Checkout } from "@/pages/Checkout";
import { PaymentResult } from "@/pages/PaymentResult";
import { Orders } from "@/pages/Orders";
import { OrderDetail } from "@/pages/OrderDetail";
import { Profile } from "@/pages/Profile";
import { Login } from "@/pages/Login";
import { Register } from "@/pages/Register";
import { Dashboard } from "@/pages/seller/Dashboard";
import { SellerOrders } from "@/pages/seller/SellerOrders";
import { SellerProducts } from "@/pages/seller/SellerProducts";
import { ProductCreate } from "@/pages/seller/ProductCreate";
import { ProductEdit } from "@/pages/seller/ProductEdit";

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
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/payment/result" element={<PaymentResult />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route
          path="*"
          element={<StubPage title="404 — Page not found" note="The page you requested does not exist." />}
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allow={["SELLER"]} />}>
          <Route element={<SellerLayout />}>
            <Route path="/seller" element={<Dashboard />} />
            <Route path="/seller/orders" element={<SellerOrders />} />
            <Route path="/seller/products" element={<SellerProducts />} />
            <Route path="/seller/products/new" element={<ProductCreate />} />
            <Route path="/seller/products/:id/edit" element={<ProductEdit />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

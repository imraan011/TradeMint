import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { AppRoutes } from "@/routes/AppRoutes";

function SimpleNavbar() {
  const { user, isAuthenticated, role, logout, loading } = useAuth();

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 20px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--bg)",
      }}
    >
      <Link to="/" style={{ fontWeight: 700, fontSize: "1.125rem" }}>
        TradeMint
      </Link>

      <nav style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {!loading && isAuthenticated ? (
          <>
            {role === "SELLER" && (
              <Link to="/seller" style={{ fontSize: "0.875rem", color: "var(--accent)" }}>
                Seller Dashboard
              </Link>
            )}
            <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
              {user.username} ({role})
            </span>
            <Button variant="secondary" size="sm" onClick={logout}>
              Logout
            </Button>
          </>
        ) : (
          !loading && (
            <>
              <Button as={Link} to="/login" variant="ghost" size="sm">
                Sign in
              </Button>
              <Button as={Link} to="/register" size="sm">
                Register
              </Button>
            </>
          )
        )}
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <>
      <SimpleNavbar />
      <main>
        <AppRoutes />
      </main>
    </>
  );
}

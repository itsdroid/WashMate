import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AppDataProvider } from "../components/dashboard/AppData.jsx";
import { AppShell } from "../components/dashboard/AppShell.jsx";
import { getCurrentUser, logoutUser } from "../services/api.js";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkLogin() {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (requestError) {
        if (requestError.response?.status === 401) {
          logoutUser();
          navigate("/login", { replace: true });
        } else {
          setError(
            requestError.response?.data?.message ||
              "Could not connect to the backend.",
          );
        }
      } finally {
        setLoading(false);
      }
    }

    checkLogin();
  }, [navigate]);

  if (loading) {
    return <p className="p-6 text-sm text-muted-foreground">Checking sign in...</p>;
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-background p-5">
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  const staffCanAccessOrders = location.pathname.startsWith("/dashboard/orders");
  const staffCanAccessBilling = location.pathname.startsWith("/dashboard/billing");

  if (user.role !== "owner" && !staffCanAccessOrders && !staffCanAccessBilling) {
    return <Navigate to="/dashboard/orders" replace />;
  }

  return (
    <AppDataProvider user={user}>
      <AppShell>
        <Outlet />
      </AppShell>
    </AppDataProvider>
  );
}

import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { useAppData } from "@/components/dashboard/AppData";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { StatCards } from "@/components/dashboard/StatCards";
import { PageHeader, primaryButton } from "@/components/dashboard/PageHeader";
import { getDashboard } from "../services/api.js";

export function Dashboard() {
  const { user } = useAppData();
  const [searchParams] = useSearchParams();
  const searchTerm = (searchParams.get("q") || "").trim().toLowerCase();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const savedDashboard = await getDashboard();
        setDashboard(savedDashboard);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            "Could not load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  let recentOrders = dashboard?.recentOrders || [];
  if (searchTerm) {
    recentOrders = recentOrders.filter((order) =>
      `${order.customer} ${order.id} ${order.service}`
        .toLowerCase()
        .includes(searchTerm),
    );
  }

  let dashboardContent;
  if (loading) {
    dashboardContent = (
      <p className="text-sm text-muted-foreground">Loading dashboard...</p>
    );
  } else if (error) {
    dashboardContent = (
      <p role="alert" className="text-sm font-semibold text-destructive">
        {error}
      </p>
    );
  } else {
    dashboardContent = (
      <>
        <StatCards stats={dashboard.stats} />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)]">
          <RevenueChart revenue={dashboard.stats.revenue} />
          <RecentOrders
            orders={recentOrders}
            user={user}
            action={
              <Link
                to="/dashboard/orders"
                className="text-sm font-bold underline underline-offset-4"
              >
                View all
              </Link>
            }
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Overview"
        description="Here is how your laundry is doing today."
        action={
          <Link to="/dashboard/orders/new" className={primaryButton}>
            + New Order
          </Link>
        }
      />

      {dashboardContent}
    </>
  );
}

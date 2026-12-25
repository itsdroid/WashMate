import { Link, useSearchParams } from "react-router-dom";
import { useAppData } from "@/components/dashboard/AppData";
import { PageHeader, primaryButton } from "@/components/dashboard/PageHeader";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { StatCards } from "@/components/dashboard/StatCards";

export function Dashboard() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const { orders: allOrders } = useAppData();
  const recent = allOrders.slice(0, 4);
  const term = q.trim().toLowerCase();
  const orders = term
    ? recent.filter((order) =>
        `${order.customer} ${order.id} ${order.service}`
          .toLowerCase()
          .includes(term),
      )
    : recent;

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

      <StatCards />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)]">
        <RevenueChart />
        <RecentOrders
          orders={orders}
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

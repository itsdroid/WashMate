import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { useAppData } from "@/components/dashboard/AppData";
import { FilterPills } from "@/components/dashboard/FilterPills";
import { PageHeader, primaryButton } from "@/components/dashboard/PageHeader";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { orderStatuses } from "@/components/dashboard/data";
const description =
  "Every laundry order in one list: search it, filter it by status, add a new one.";
export function Orders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get("status");
  const q = searchParams.get("q") ?? "";
  const { orders } = useAppData();
  const status = orderStatuses.find((s) => s === rawStatus) ?? "All";
  const term = q.trim().toLowerCase();
  const matching = term
    ? orders.filter((order) =>
        `${order.customer} ${order.id} ${order.service}`
          .toLowerCase()
          .includes(term),
      )
    : orders;
  const visible =
    status === "All" ? matching : matching.filter((o) => o.status === status);
  const update = (nextStatus, nextQ) =>
    setSearchParams(
      {
        ...(nextStatus !== "All" ? { status: nextStatus } : {}),
        ...(nextQ ? { q: nextQ } : {}),
      },
      { replace: true },
    );
  return (
    <>
      <PageHeader
        title="Orders"
        description="Track every order from drop-off to pickup."
        action={
          <Link to="/dashboard/orders/new" className={primaryButton}>
            + New Order
          </Link>
        }
      />

      <label className="flex h-12 w-full items-center gap-3 rounded-full bg-card px-5 lg:max-w-sm">
        <Search className="size-[18px] shrink-0" strokeWidth={2} />
        <input
          type="search"
          aria-label="Search orders"
          placeholder="Search by name, order number or service"
          value={q}
          onChange={(event) => update(status, event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-hidden placeholder:text-muted-foreground"
        />
      </label>

      <FilterPills
        label="Filter by status"
        active={status}
        onSelect={(value) => update(value, q)}
        options={[
          { value: "All", count: matching.length },
          ...orderStatuses.map((value) => ({
            value,
            count: matching.filter((o) => o.status === value).length,
          })),
        ]}
      />

      <RecentOrders
        orders={visible}
        title={status === "All" ? "All orders" : `${status} orders`}
        emptyText="No orders match this view."
      />
    </>
  );
}

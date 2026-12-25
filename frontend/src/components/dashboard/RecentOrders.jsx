import { formatRupees } from "./data";
const statusStyles = {
  Ready: "bg-primary text-primary-foreground",
  Processing: "bg-secondary-soft text-secondary-foreground",
  Pending: "bg-muted text-muted-foreground",
  Completed: "bg-ink text-ink-foreground",
};
export function RecentOrders({
  orders,
  title = "Recent orders",
  emptyText = "No recent orders match your search.",
  action,
}) {
  return (
    <section className="wm-dashboard-recent-orders min-w-0 rounded-[2rem] bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {action}
      </div>
      {orders.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {emptyText}
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {orders.map((order) => (
            <li
              key={order.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3.5 last:pb-1"
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-baseline gap-x-3 text-base">
                  <span className="truncate font-bold">{order.customer}</span>
                  <span className="text-muted-foreground">#{order.id}</span>
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {order.service} · {formatRupees(order.amount)}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-bold ${statusStyles[order.status]}`}
              >
                {order.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

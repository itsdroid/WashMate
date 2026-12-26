import { useState } from "react";
import { Eye, Trash2 } from "lucide-react";
import { OrderDetails } from "./OrderDetails";
import { formatRupees, orderStatuses } from "./data";
const statusStyles = {
  Ready: "bg-primary text-primary-foreground",
  Processing: "bg-secondary-soft text-secondary-foreground",
  Pending: "bg-muted text-muted-foreground",
  Completed: "bg-ink text-ink-foreground",
  Cancelled: "bg-destructive text-white",
};
export function RecentOrders({
  orders,
  title = "Recent orders",
  emptyText = "No recent orders match your search.",
  action,
  onStatusChange,
  onDelete,
  onCreateInvoice,
  invoicedOrderIds = [],
  invoiceIdsLoaded = true,
  invoiceBusyOrderId = "",
  user,
  workers = [],
  invoicesByOrderId = {},
  onSave,
  onPaymentStatusChange,
  onCancel,
  onCancellationRequest,
  onRejectCancellation,
  onPreviewInvoice,
}) {
  const [openOrderId, setOpenOrderId] = useState("");
  const selectedOrder = orders.find((order) => order.id === openOrderId);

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
                  <span className="text-muted-foreground">{order.id}</span>
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {order.service} · {formatRupees(order.amount)}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                {onStatusChange && order.status !== "Cancelled" ? (
                  <select
                    aria-label={`Change status for order ${order.id}`}
                    value={order.status}
                    onChange={(event) =>
                      onStatusChange(order.id, event.target.value)
                    }
                    className={`rounded-full px-3.5 py-1.5 text-[13px] font-bold outline-hidden ${statusStyles[order.status]}`}
                  >
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span
                    className={`rounded-full px-3.5 py-1.5 text-[13px] font-bold ${statusStyles[order.status]}`}
                  >
                    {order.status}
                  </span>
                )}
                {onCreateInvoice &&
                invoiceIdsLoaded &&
                !invoicedOrderIds.includes(order.id) ? (
                  <button
                    type="button"
                    disabled={invoiceBusyOrderId === order.id}
                    onClick={() => onCreateInvoice(order)}
                    className="rounded-full bg-muted px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                  >
                    {invoiceBusyOrderId === order.id ? "Creating..." : "Create invoice"}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() =>
                    setOpenOrderId((currentId) =>
                      currentId === order.id ? "" : order.id,
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-3 text-xs font-bold"
                >
                  <Eye className="size-3.5" />
                  Details
                </button>
                {onDelete ? (
                  <button
                    type="button"
                    aria-label={`Delete order ${order.id}`}
                    onClick={() => onDelete(order.id)}
                    className="grid size-9 place-items-center rounded-full bg-muted"
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      {selectedOrder && user ? (
        <OrderDetails
          order={selectedOrder}
          user={user}
          workers={workers}
          invoice={invoicesByOrderId[selectedOrder.id]}
          onClose={() => setOpenOrderId("")}
          onSave={onSave}
          onPaymentStatusChange={onPaymentStatusChange}
          onCancel={onCancel}
          onCancellationRequest={onCancellationRequest}
          onRejectCancellation={onRejectCancellation}
          onPreviewInvoice={onPreviewInvoice}
        />
      ) : null}
    </section>
  );
}

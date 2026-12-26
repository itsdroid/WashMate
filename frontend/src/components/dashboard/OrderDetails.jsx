import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { formatRupees } from "./data";

const paymentStatuses = ["Unpaid", "Paid", "Overdue"];
const priorities = ["Low", "Normal", "High"];

function itemTotal(item) {
  if (item.pricingType === "perKg") {
    return Number(item.weight || 0) * Number(item.price || 0);
  }

  return Number(item.price || 0) * Number(item.quantity || 0);
}

function formatDate(value) {
  if (!value) {
    return "Not set";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return date.toLocaleDateString();
}

function dateInputValue(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export function OrderDetails({
  order,
  user,
  workers = [],
  invoice,
  onClose,
  onSave,
  onPaymentStatusChange,
  onCancel,
  onCancellationRequest,
  onRejectCancellation,
  onPreviewInvoice,
}) {
  const [editing, setEditing] = useState(false);
  const [customer, setCustomer] = useState(order.customer || "");
  const [phone, setPhone] = useState(order.phone || "");
  const [notes, setNotes] = useState(order.notes || "");
  const [amount, setAmount] = useState(String(order.amount || 0));
  const [dueDate, setDueDate] = useState(dateInputValue(order.dueDate));
  const [priority, setPriority] = useState(order.priority || "Normal");
  const [workerId, setWorkerId] = useState(order.workerId || "");
  const [items, setItems] = useState(() =>
    order.items?.length
      ? order.items.map((item) => ({
          garment: item.garment || "",
          service: item.service || "",
          quantity: item.quantity ?? 1,
          pricingType: item.pricingType || (item.unit === "kg" ? "perKg" : "perPiece"),
          weight: item.weight ?? "",
          unit: item.unit || "",
          price: item.price ?? 0,
          total: item.total,
        }))
      : [
          {
            service: order.service || "",
            quantity: 1,
            unit: "",
            price: order.amount || 0,
          },
        ],
  );
  const [cancellationReason, setCancellationReason] = useState(
    order.cancellationRequest?.reason || order.cancellationReason || "",
  );
  const [requestReason, setRequestReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isOwner = user.role === "owner";
  const paymentStatus = invoice?.status || order.paymentStatus || "Unpaid";

  useEffect(() => {
    setCustomer(order.customer || "");
    setPhone(order.phone || "");
    setNotes(order.notes || "");
    setAmount(String(order.amount || 0));
    setDueDate(dateInputValue(order.dueDate));
    setPriority(order.priority || "Normal");
    setWorkerId(order.workerId || "");
    setItems(
      order.items?.length
        ? order.items.map((item) => ({
            garment: item.garment || "",
            service: item.service || "",
            quantity: item.quantity ?? 1,
            pricingType: item.pricingType || (item.unit === "kg" ? "perKg" : "perPiece"),
            weight: item.weight ?? "",
            unit: item.unit || "",
            price: item.price ?? 0,
            total: item.total,
          }))
        : [
            {
              service: order.service || "",
              quantity: 1,
              unit: "",
              price: order.amount || 0,
            },
          ],
    );
    setCancellationReason(
      order.cancellationRequest?.reason || order.cancellationReason || "",
    );
  }, [order]);

  function updateItem(index, field, value) {
    setItems((currentItems) =>
      currentItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  async function saveDetails(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const cleanItems = items.map((item) => ({
      garment: (item.garment || "").trim(),
      service: item.service.trim(),
      quantity: Number(item.quantity) || 0,
      pricingType: item.pricingType,
      weight: item.weight === "" ? undefined : Number(item.weight),
      unit: item.unit.trim(),
      price: Number(item.price) || 0,
      total: item.total,
    }));
    const firstItem = cleanItems[0];
    const service = cleanItems.length > 1
      ? `${firstItem.service} +${cleanItems.length - 1} more`
      : firstItem.service;

    try {
      await onSave(order.id, {
        customer: customer.trim(),
        phone: phone.trim(),
        service,
        items: cleanItems,
        amount: items.some((item) => item.garment)
          ? items.reduce((sum, item) => sum + itemTotal(item), 0)
          : Number(amount) || 0,
        notes: notes.trim(),
        dueDate: dueDate || null,
        priority,
        workerId: workerId || null,
      });
      setEditing(false);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not save order details.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function changePaymentStatus(nextStatus) {
    setError("");
    try {
      await onPaymentStatusChange(order.id, nextStatus);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not update payment status.",
      );
    }
  }

  async function cancelOrder(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onCancel(order.id, cancellationReason.trim());
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not cancel this order.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function requestCancellation(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onCancellationRequest(order.id, requestReason.trim());
      setRequestReason("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not send the request.",
      );
    } finally {
      setSaving(false);
    }
  }

  const fieldClass = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-hidden focus-visible:ring-2 focus-visible:ring-slate-400";

  return (
    <div
      className="fixed inset-0 z-[65] overflow-y-auto bg-black/65 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-details-title"
    >
      <section className="mx-auto max-w-3xl rounded-3xl bg-card p-5 shadow-2xl sm:p-7">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Order details
            </p>
            <h2 id="order-details-title" className="mt-1 text-2xl font-extrabold">
              {order.id}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {order.customer} · {order.status}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close order details"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-full bg-muted"
          >
            <X className="size-4" />
          </button>
        </header>

        {error ? (
          <p role="alert" className="mt-4 text-sm font-semibold text-destructive">
            {error}
          </p>
        ) : null}

        {editing && isOwner ? (
          <form onSubmit={saveDetails} className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Customer name
                <input className={fieldClass} value={customer} onChange={(event) => setCustomer(event.target.value)} required />
              </label>
              <label className="text-sm font-semibold">
                Customer phone
                <input className={fieldClass} value={phone} onChange={(event) => setPhone(event.target.value)} />
              </label>
              <label className="text-sm font-semibold">
                Total amount
                <input className={fieldClass} type="number" min="0" step="0.01" value={items.some((item) => item.garment) ? items.reduce((sum, item) => sum + itemTotal(item), 0) : amount} onChange={(event) => setAmount(event.target.value)} readOnly={items.some((item) => item.garment)} required />
              </label>
              <label className="text-sm font-semibold">
                Delivery date
                <input className={fieldClass} type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
              </label>
              <label className="text-sm font-semibold">
                Priority
                <select className={fieldClass} value={priority} onChange={(event) => setPriority(event.target.value)}>
                  {priorities.map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label className="text-sm font-semibold">
                Assigned staff
                <select className={fieldClass} value={workerId} onChange={(event) => setWorkerId(event.target.value)}>
                  <option value="">Unassigned</option>
                  {workers.map((worker) => (
                    <option key={worker._id} value={worker._id}>{worker.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold">Garment and service details</h3>
                <button
                  type="button"
                  onClick={() => setItems((current) => [...current, { service: "", quantity: 1, unit: "", price: 0 }])}
                  className="text-xs font-bold text-primary"
                >
                  Add line
                </button>
              </div>
              <div className="space-y-2">
                {items.map((item, index) => (
                  <div key={index} className={`grid gap-2 rounded-2xl bg-muted p-3 ${item.garment && item.pricingType === "perKg" ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_4rem_5rem_5rem_7rem_auto]" : item.garment ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_4rem_5rem_7rem_auto]" : "sm:grid-cols-[minmax(0,1fr)_5rem_5rem_7rem_auto]"}`}>
                    {item.garment ? <input aria-label={`Garment for line ${index + 1}`} className={fieldClass} placeholder="Garment" value={item.garment} onChange={(event) => updateItem(index, "garment", event.target.value)} /> : null}
                    <input aria-label={`Service line ${index + 1}`} className={fieldClass} placeholder="Garment or service" value={item.service} onChange={(event) => updateItem(index, "service", event.target.value)} />
                    <input aria-label={`Quantity for line ${index + 1}`} className={fieldClass} type="number" min="0" step="1" value={item.quantity} onChange={(event) => updateItem(index, "quantity", event.target.value)} />
                    {item.garment && item.pricingType === "perKg" ? <input aria-label={`Weight in kg for line ${index + 1}`} className={fieldClass} type="number" min="0.01" step="0.01" value={item.weight} onChange={(event) => updateItem(index, "weight", event.target.value)} /> : null}
                    <input aria-label={`Unit for line ${index + 1}`} className={fieldClass} placeholder="Unit" value={item.unit} onChange={(event) => updateItem(index, "unit", event.target.value)} />
                    <input aria-label={`Unit price for line ${index + 1}`} className={fieldClass} type="number" min="0" step="0.01" value={item.price} onChange={(event) => updateItem(index, "price", event.target.value)} readOnly={Boolean(item.garment)} />
                    <button type="button" disabled={items.length === 1} onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="rounded-xl px-3 text-xs font-bold text-destructive disabled:opacity-40">Remove</button>
                  </div>
                ))}
              </div>
            </div>

            <label className="block text-sm font-semibold">
              Order notes
              <textarea className={`${fieldClass} h-20 resize-y py-3`} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setEditing(false)} className="h-10 rounded-full bg-muted px-5 text-sm font-bold">Cancel edit</button>
              <button type="submit" disabled={saving} className="h-10 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button>
            </div>
          </form>
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-muted p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Customer</p>
                <p className="mt-2 font-bold">{order.customer}</p>
                <p className="mt-1 text-sm text-muted-foreground">{order.phone || "No phone recorded"}</p>
              </div>
              <div className="rounded-2xl bg-muted p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Order</p>
                <p className="mt-2 font-bold">{order.service}</p>
                <p className="mt-1 text-sm text-muted-foreground">Priority: {order.priority || "Normal"} · Delivery: {formatDate(order.dueDate)}</p>
                <p className="mt-1 text-sm text-muted-foreground">Assigned to: {order.workerName || "Unassigned"}</p>
              </div>
            </div>

            <section className="mt-5 rounded-2xl border border-border p-4">
              <h3 className="font-bold">Garments and services</h3>
              {order.items?.length ? (
                <ul className="mt-2 divide-y divide-border">
                  {order.items.map((item, index) => (
                    <li key={`${item.garment || item.service}-${index}`} className="flex justify-between gap-3 py-2 text-sm">
                      <span>{item.garment ? `${item.garment} · ${item.service}` : item.service} · {item.quantity} {item.pricingType === "perKg" ? "pcs" : item.unit}{item.pricingType === "perKg" ? ` · ${item.weight} kg` : ""}</span>
                      <span className="font-bold">{formatRupees(itemTotal(item))}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">No garment details recorded.</p>
              )}
              <p className="mt-3 border-t border-border pt-3 text-right font-extrabold">Total: {formatRupees(order.amount)}</p>
              {order.notes ? <p className="mt-3 text-sm text-muted-foreground">Notes: {order.notes}</p> : null}
            </section>

            <section className="mt-4 grid gap-3 rounded-2xl bg-muted p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Payment status</p>
                {onPaymentStatusChange ? (
                  <select
                    aria-label={`Payment status for order ${order.id}`}
                    value={paymentStatus}
                    onChange={(event) => changePaymentStatus(event.target.value)}
                    className="mt-2 h-10 rounded-full bg-card px-4 text-sm font-bold"
                  >
                    {paymentStatuses.map((value) => <option key={value}>{value}</option>)}
                  </select>
                ) : (
                  <p className="mt-2 text-sm font-bold">{paymentStatus}</p>
                )}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Invoice</p>
                {invoice ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-bold">{invoice.id}</span>
                    <span>{invoice.status} · {formatRupees(invoice.amount)}</span>
                    {onPreviewInvoice ? (
                      <button type="button" onClick={() => onPreviewInvoice(invoice.id)} className="font-bold text-primary">Preview</button>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">No invoice created yet.</p>
                )}
              </div>
            </section>

            {order.status === "Cancelled" ? (
              <p className="mt-4 rounded-2xl bg-muted p-4 text-sm">
                Cancellation reason: {order.cancellationReason || "No reason recorded"}
              </p>
            ) : null}
            {order.cancellationRequest?.status === "Pending" ? (
              <div className="mt-4 rounded-2xl bg-muted p-4 text-sm">
                <p>
                  Cancellation requested by {order.cancellationRequest.requestedByName}: {order.cancellationRequest.reason}
                </p>
                {isOwner && onRejectCancellation ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true);
                      setError("");
                      try {
                        await onRejectCancellation(order.id);
                      } catch (requestError) {
                        setError(
                          requestError.response?.data?.message ||
                            "Could not reject the request.",
                        );
                      } finally {
                        setSaving(false);
                      }
                    }}
                    className="mt-3 h-9 rounded-full border border-border px-4 text-xs font-bold"
                  >
                    Reject request
                  </button>
                ) : null}
              </div>
            ) : null}

            {order.status !== "Cancelled" && isOwner && onCancel ? (
              <form onSubmit={cancelOrder} className="mt-4 rounded-2xl border border-border p-4">
                <label className="block text-sm font-bold">
                  Cancellation reason
                  <input className={`${fieldClass} mt-2`} value={cancellationReason} onChange={(event) => setCancellationReason(event.target.value)} required />
                </label>
                <p className="mt-2 text-xs text-muted-foreground">Cancelling closes the order permanently.</p>
                <button type="submit" disabled={saving} className="mt-3 h-10 rounded-full bg-destructive px-5 text-sm font-bold text-white disabled:opacity-60">Cancel order</button>
              </form>
            ) : null}
            {order.status !== "Cancelled" && !isOwner && onCancellationRequest ? (
              <form onSubmit={requestCancellation} className="mt-4 rounded-2xl border border-border p-4">
                <label className="block text-sm font-bold">
                  Request cancellation
                  <input className={`${fieldClass} mt-2`} value={requestReason} onChange={(event) => setRequestReason(event.target.value)} required />
                </label>
                <button type="submit" disabled={saving || order.cancellationRequest?.status === "Pending"} className="mt-3 h-10 rounded-full bg-muted px-5 text-sm font-bold disabled:opacity-60">{order.cancellationRequest?.status === "Pending" ? "Request pending owner review" : "Send request"}</button>
              </form>
            ) : null}

            {isOwner && onSave ? (
              <div className="mt-4 flex justify-end">
                <button type="button" onClick={() => setEditing(true)} className="h-10 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">Edit order details</button>
              </div>
            ) : null}
          </>
        )}

        <section className="mt-5 border-t border-border pt-4">
          <h3 className="font-bold">Activity history</h3>
          {order.activity?.length ? (
            <ol className="mt-3 space-y-3">
              {[...order.activity].reverse().map((item, index) => (
                <li key={`${item.action}-${item.createdAt}-${index}`} className="rounded-xl bg-muted p-3 text-sm">
                  <p className="font-bold">{item.action}</p>
                  {item.previousValue || item.newValue ? (
                    <p className="mt-1 break-words text-xs text-muted-foreground">
                      {item.previousValue ? `${item.previousValue} → ` : ""}{item.newValue}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.userName} · {formatDate(item.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">No activity recorded.</p>
          )}
        </section>
      </section>
    </div>
  );
}

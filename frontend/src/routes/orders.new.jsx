import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { useAppData } from "@/components/dashboard/AppData";
import { Field } from "@/components/dashboard/Field";
import {
  formatRupees,
  orderTotal,
  serviceGroups,
  services,
} from "@/components/dashboard/data";
export function NewOrder() {
  const { addOrder } = useAppData();
  const navigate = useNavigate();
  const [quantities, setQuantities] = useState({});
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [tried, setTried] = useState(false);
  const lines = services
    .map((service) => ({ service, quantity: quantities[service.key] ?? 0 }))
    .filter((line) => line.quantity > 0);
  const total = orderTotal(quantities);
  const nameError = customer.trim() ? "" : "Enter the customer's name.";
  const phoneError = /^\d{10}$/.test(phone.replace(/\s/g, ""))
    ? ""
    : "Enter a 10-digit phone number.";
  const itemsError = lines.length > 0 ? "" : "Add at least one service.";
  const change = (key, by) =>
    setQuantities((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] ?? 0) + by),
    }));
  const submit = (event) => {
    event.preventDefault();
    setTried(true);
    const first = lines[0];
    if (nameError || phoneError || !first) return;
    const service =
      lines.length > 1
        ? `${first.service.name} +${lines.length - 1} more`
        : first.service.name;
    addOrder({ customer: customer.trim(), service, amount: total });
    navigate("/dashboard/orders");
  };
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 lg:gap-6">
      <div className="flex items-center gap-3">
        <Link
          to="/dashboard/orders"
          aria-label="Back to orders"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-card"
        >
          <ArrowLeft className="size-5" strokeWidth={2} />
        </Link>
        <div className="min-w-0">
          <h1 className="text-3xl leading-none font-bold tracking-tight lg:text-4xl">
            New order
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-[15px]">
            Select services, then add the customer.
          </p>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <div className="flex min-w-0 flex-col gap-6">
          {serviceGroups.map((group) => (
            <section key={group} aria-label={group}>
              <h2 className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-sm font-bold text-ink-foreground">
                {group}
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-3">
                {services
                  .filter((service) => service.group === group)
                  .map((service, index) => (
                    <ServiceCard
                      key={service.key}
                      service={service}
                      quantity={quantities[service.key] ?? 0}
                      tinted={index % 2 === 1}
                      onChange={(by) => change(service.key, by)}
                    />
                  ))}
              </div>
            </section>
          ))}
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-0">
          <section className="flex flex-col gap-4 rounded-[2rem] bg-card p-5">
            <h2 className="text-lg font-bold">Customer</h2>
            <Field
              label="Name"
              name="customer"
              autoComplete="off"
              placeholder="Priya Sharma"
              value={customer}
              onChange={(event) => setCustomer(event.target.value)}
              error={tried && nameError}
            />
            <Field
              label="Phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="off"
              placeholder="98765 43210"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              error={tried && phoneError}
            />
            <Field
              label="Notes (optional)"
              name="notes"
              placeholder="Starch on shirts, delicate saree…"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </section>

          <section className="rounded-[2rem] bg-ink p-5 text-ink-foreground">
            <h2 className="text-lg font-bold">Order summary</h2>
            {lines.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted-foreground">
                No services added yet.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2.5 text-[15px]">
                {lines.map(({ service, quantity }) => (
                  <li
                    key={service.key}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"
                  >
                    <span className="truncate">
                      {service.name}
                      <span className="text-ink-muted-foreground">
                        {" "}
                        × {quantity} {service.unit}
                      </span>
                    </span>
                    <span className="font-bold">
                      {formatRupees(service.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex items-baseline justify-between border-t border-ink-muted pt-4">
              <span className="font-semibold">Total</span>
              <span
                className="text-3xl font-extrabold tracking-tight"
                data-testid="order-total"
              >
                {formatRupees(total)}
              </span>
            </div>
            {tried && itemsError ? (
              <p
                role="alert"
                className="mt-3 text-sm font-semibold text-primary"
              >
                {itemsError}
              </p>
            ) : null}
            <button
              type="submit"
              className="mt-4 h-12 w-full rounded-full bg-primary text-[15px] font-bold text-primary-foreground transition-transform active:scale-95"
            >
              Create order
            </button>
          </section>
        </div>
      </div>
    </form>
  );
}
function ServiceCard({ service, quantity, tinted, onChange }) {
  const Icon = service.icon;
  const selected = quantity > 0;
  const tone = selected
    ? "bg-primary"
    : tinted
      ? "bg-secondary-soft"
      : "bg-card";
  return (
    <article
      className={`flex min-h-44 min-w-0 flex-col rounded-[1.75rem] p-4 transition-colors ${tone}`}
    >
      <span
        className={`grid size-12 place-items-center rounded-2xl ${selected ? "bg-ink text-ink-foreground" : tinted ? "bg-card" : "bg-secondary-soft"}`}
      >
        <Icon className="size-6" strokeWidth={1.8} />
      </span>
      <h3 className="mt-auto pt-4 text-base leading-tight font-bold">
        {service.name}
      </h3>
      <div className="mt-1.5 flex min-h-9 items-center justify-between gap-2">
        <p className="text-[13px] text-foreground/70">
          {formatRupees(service.price)} / {service.unit}
        </p>
        {selected ? (
          <div className="flex h-9 shrink-0 items-center rounded-full bg-ink text-ink-foreground">
            <button
              type="button"
              aria-label={`Remove one ${service.name}`}
              onClick={() => onChange(-1)}
              className="grid size-9 place-items-center rounded-full"
            >
              <Minus className="size-4" strokeWidth={2.4} />
            </button>
            <span
              className="min-w-4 text-center text-sm font-extrabold"
              aria-live="polite"
            >
              {quantity}
            </span>
            <button
              type="button"
              aria-label={`Add one ${service.name}`}
              onClick={() => onChange(1)}
              className="grid size-9 place-items-center rounded-full"
            >
              <Plus className="size-4" strokeWidth={2.4} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            aria-label={`Add ${service.name}`}
            onClick={() => onChange(1)}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-ink-foreground transition-transform active:scale-90"
          >
            <Plus className="size-4" strokeWidth={2.4} />
          </button>
        )}
      </div>
    </article>
  );
}

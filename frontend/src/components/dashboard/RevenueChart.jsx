import { formatRupees } from "./data";

export function RevenueChart({ revenue }) {
  return (
    <section className="wm-dashboard-revenue flex min-w-0 flex-col rounded-[2rem] bg-ink p-5 text-ink-foreground sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Revenue collected</h2>
        <span className="rounded-full bg-ink-muted px-4 py-1.5 text-sm font-bold">
          Paid invoices
        </span>
      </div>
      <div className="mt-6 flex flex-1 flex-col justify-center">
        <p className="text-4xl font-extrabold tracking-tight">
          {formatRupees(revenue)}
        </p>
        <p className="mt-3 text-sm text-ink-muted-foreground">
          Total amount from paid invoices
        </p>
      </div>
    </section>
  );
}

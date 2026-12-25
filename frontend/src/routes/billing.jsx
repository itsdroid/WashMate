import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FilterPills } from "@/components/dashboard/FilterPills";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { formatRupees, invoiceStatuses } from "@/components/dashboard/data";
import { getInvoices } from "../services/invoices.js";

const description =
  "Invoices for your laundry orders: what has been paid, what is due and what is overdue.";
const statusStyles = {
  Paid: "bg-primary text-primary-foreground",
  Unpaid: "bg-secondary-soft text-secondary-foreground",
  Overdue: "bg-ink text-ink-foreground",
};

export function Billing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get("status");

  // const [invoices, setInvoices] = useState([
  //   {
  //     id: "INV-2046",
  //     orderId: "WM1024",
  //     customer: "Priya Sharma",
  //     date: "24 Dec",
  //     amount: 450,
  //     status: "Unpaid",
  //   },
  //   {
  //     id: "INV-2045",
  //     orderId: "WM1023",
  //     customer: "Rahul Mehta",
  //     date: "23 Dec",
  //     amount: 820,
  //     status: "Unpaid",
  //   },
  // ]);

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchInvoices() {
      try {
        const data = await getInvoices();
        setInvoices(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchInvoices();
  }, []);

  if (loading) return <p>Loading invoices...</p>;

  const sumOf = (status) =>
    invoices
      .filter((i) => i.status === status)
      .reduce((sum, i) => sum + i.amount, 0);

  const status = invoiceStatuses.find((s) => s === rawStatus) ?? "All";
  const visible =
    status === "All" ? invoices : invoices.filter((i) => i.status === status);
  const totals = [
    { label: "Collected", value: sumOf("Paid"), note: "Paid invoices" },
    { label: "Awaiting payment", value: sumOf("Unpaid"), note: "Not yet due" },
    {
      label: "Overdue",
      value: sumOf("Overdue"),
      note: "Follow up with customers",
    },
  ];
  return (
    <>
      <PageHeader
        title="Billing"
        description="Invoices and payments for your orders."
      />

      <section
        aria-label="Billing totals"
        className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4"
      >
        {totals.map((total, index) => (
          <article
            key={total.label}
            className={`min-w-0 rounded-[1.75rem] p-4 sm:p-5 ${index === 0 ? "col-span-2 bg-ink text-ink-foreground lg:col-span-1" : "bg-card"}`}
          >
            <h2 className="truncate text-sm font-semibold opacity-80 sm:text-[15px]">
              {total.label}
            </h2>
            <p className="mt-3 text-[1.7rem] leading-none font-extrabold tracking-tight sm:text-4xl">
              {formatRupees(total.value)}
            </p>
            <p className="mt-3 truncate text-[13px] opacity-70 sm:text-sm">
              {total.note}
            </p>
          </article>
        ))}
      </section>

      <FilterPills
        label="Filter by payment status"
        active={status}
        onSelect={(value) =>
          setSearchParams(value === "All" ? {} : { status: value }, {
            replace: true,
          })
        }
        options={[
          { value: "All", count: invoices.length },
          ...invoiceStatuses.map((value) => ({
            value,
            count: invoices.filter((i) => i.status === value).length,
          })),
        ]}
      />

      <section className="min-w-0 rounded-[2rem] bg-card p-5 sm:p-6">
        <h2 className="text-lg font-bold">
          {status === "All" ? "All invoices" : `${status} invoices`}
        </h2>
        <ul className="mt-2 divide-y divide-border">
          {visible.map((invoice) => (
            <li
              key={invoice.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3.5 last:pb-1"
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-baseline gap-x-3 text-base">
                  <span className="truncate font-bold">{invoice.customer}</span>
                  <span className="text-muted-foreground">{invoice.id}</span>
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  Order #{invoice.orderId} · {invoice.date}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                <span className="text-base font-extrabold">
                  {formatRupees(invoice.amount)}
                </span>
                <span
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-bold ${statusStyles[invoice.status]}`}
                >
                  {invoice.status}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

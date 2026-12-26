import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, Trash2 } from "lucide-react";
import { InvoicePreview } from "@/components/billing/InvoicePreview";
import { useAppData } from "@/components/dashboard/AppData";
import { FilterPills } from "@/components/dashboard/FilterPills";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { formatRupees, invoiceStatuses } from "@/components/dashboard/data";
import {
  deleteInvoice,
  getInvoice,
  getInvoices,
  updateInvoice,
} from "../services/invoices.js";

const statusStyles = {
  Paid: "bg-primary text-primary-foreground",
  Unpaid: "bg-secondary-soft text-secondary-foreground",
  Overdue: "bg-ink text-ink-foreground",
};

export function Billing() {
  const { user } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get("status");
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);
  const [previewLoadingId, setPreviewLoadingId] = useState("");
  const status = invoiceStatuses.find((value) => value === rawStatus) || "All";

  useEffect(() => {
    async function loadInvoices() {
      try {
        const savedInvoices = await getInvoices();
        setInvoices(savedInvoices);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Could not load invoices.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadInvoices();
  }, []);

  async function changeStatus(id, nextStatus) {
    setError("");
    try {
      const savedInvoice = await updateInvoice(id, { status: nextStatus });
      setInvoices((currentInvoices) =>
        currentInvoices.map((invoice) =>
          invoice.id === id ? savedInvoice : invoice,
        ),
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not update invoice status.",
      );
    }
  }

  async function removeInvoice(id) {
    setError("");
    try {
      await deleteInvoice(id);
      setInvoices((currentInvoices) =>
        currentInvoices.filter((invoice) => invoice.id !== id),
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not delete invoice.",
      );
    }
  }

  async function openPreview(id) {
    setError("");
    setPreviewLoadingId(id);
    try {
      const invoiceData = await getInvoice(id);
      setPreview(invoiceData);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not open the invoice.",
      );
    } finally {
      setPreviewLoadingId("");
    }
  }

  const sumOf = (invoiceStatus) =>
    invoices
      .filter((invoice) => invoice.status === invoiceStatus)
      .reduce((sum, invoice) => sum + invoice.amount, 0);

  const visibleInvoices =
    status === "All"
      ? invoices
      : invoices.filter((invoice) => invoice.status === status);
  const totals = [
    { label: "Collected", value: sumOf("Paid"), note: "Paid invoices" },
    {
      label: "Awaiting payment",
      value: sumOf("Unpaid"),
      note: "Not yet due",
    },
    {
      label: "Overdue",
      value: sumOf("Overdue"),
      note: "Follow up with customers",
    },
  ];

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading invoices...</p>;
  }

  return (
    <>
      <PageHeader
        title="Billing"
        description="Invoices and payments for your laundry orders."
      />

      {error ? (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : null}

      {user.role === "owner" ? (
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
      ) : null}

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
            count: invoices.filter((invoice) => invoice.status === value)
              .length,
          })),
        ]}
      />

      <section className="min-w-0 rounded-[2rem] bg-card p-5 sm:p-6">
        <h2 className="text-lg font-bold">
          {status === "All" ? "All invoices" : `${status} invoices`}
        </h2>
        {visibleInvoices.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No invoices found.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {visibleInvoices.map((invoice) => (
              <li
                key={invoice.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3.5 last:pb-1"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-baseline gap-x-3 text-base">
                    <span className="truncate font-bold">
                      {invoice.customer}
                    </span>
                    <span className="text-muted-foreground">{invoice.id}</span>
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    Order {invoice.orderId} · {invoice.date}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                  <span className="text-base font-extrabold">
                    {formatRupees(invoice.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openPreview(invoice.id)}
                    disabled={previewLoadingId === invoice.id}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-3 text-xs font-bold disabled:opacity-60"
                  >
                    <Eye className="size-3.5" />
                    {previewLoadingId === invoice.id ? "Loading..." : "Preview"}
                  </button>
                  <select
                    aria-label={`Payment status for invoice ${invoice.id}`}
                    value={invoice.status}
                    onChange={(event) =>
                      changeStatus(invoice.id, event.target.value)
                    }
                    className={`rounded-full px-3.5 py-1.5 text-[13px] font-bold outline-hidden ${statusStyles[invoice.status]}`}
                  >
                    {invoiceStatuses.map((invoiceStatus) => (
                      <option key={invoiceStatus} value={invoiceStatus}>
                        {invoiceStatus}
                      </option>
                    ))}
                  </select>
                  {user.role === "owner" ? (
                    <button
                      type="button"
                      aria-label={`Delete invoice ${invoice.id}`}
                      onClick={() => removeInvoice(invoice.id)}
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
      </section>
      {preview ? (
        <InvoicePreview
          invoiceData={preview}
          onClose={() => setPreview(null)}
        />
      ) : null}
    </>
  );
}

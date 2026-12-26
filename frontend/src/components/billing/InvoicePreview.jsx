import { useEffect, useState } from "react";
import { Download, Printer, X } from "lucide-react";
import QRCode from "qrcode";
import { formatRupees } from "@/components/dashboard/data";

function getLineAmount(item) {
  if (typeof item.total === "number") {
    return item.total;
  }

  if (typeof item.quantity === "number" && typeof item.price === "number") {
    return item.quantity * item.price;
  }

  if (typeof item.amount === "number") {
    return item.amount;
  }

  return null;
}

function getItemDescription(item) {
  if (Array.isArray(item.garments)) {
    const garmentSummary = item.garments
      .map((garment) => `${garment.garment} × ${garment.quantity}`)
      .join(", ");
    return `${garmentSummary} — ${item.service || "Laundry service"}`;
  }

  return item.garment
    ? `${item.garment} — ${item.service || "Laundry service"}`
    : item.service || "Service details unavailable";
}

export function InvoicePreview({ invoiceData, onClose }) {
  const { invoice, order, shop } = invoiceData;
  const amount = Number(invoice.amount) || 0;
  const upiId = shop?.upiId?.trim() || "";
  const payeeName = shop?.upiDisplayName?.trim() || shop?.name?.trim() || "";
  const upiIdIsValid = /^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$/.test(upiId);
  const hasOrderItems = Array.isArray(order?.items) && order.items.length > 0;
  const items = hasOrderItems
    ? order.items
    : [
        {
          service: order?.service || "Order line details unavailable",
          amount,
        },
      ];
  const lineAmounts = items.map((item) => getLineAmount(item));
  const hasSubtotal = lineAmounts.every((lineAmount) => lineAmount !== null);
  const subtotal = hasSubtotal
    ? lineAmounts.reduce((total, lineAmount) => total + lineAmount, 0)
    : null;
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState("");

  useEffect(() => {
    let isActive = true;
    setQrDataUrl("");
    setQrError("");

    if (!shop?.upiPaymentsEnabled) {
      setQrLoading(false);
      return () => {
        isActive = false;
      };
    }

    if (!upiIdIsValid) {
      setQrError("Add a valid UPI ID in Settings to create a payment QR code.");
      setQrLoading(false);
      return () => {
        isActive = false;
      };
    }

    if (amount <= 0) {
      setQrError("A payment QR code is unavailable because no amount is due.");
      setQrLoading(false);
      return () => {
        isActive = false;
      };
    }

    setQrLoading(true);
    const paymentDetails = new URLSearchParams({
      pa: upiId,
      pn: payeeName,
      am: amount.toFixed(2),
      cu: "INR",
      tr: invoice.id,
      tn: `Invoice ${invoice.id}`,
    });

    QRCode.toDataURL(`upi://pay?${paymentDetails.toString()}`, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 480,
    })
      .then((dataUrl) => {
        if (isActive) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (isActive) setQrError("Could not create the payment QR code.");
      })
      .finally(() => {
        if (isActive) setQrLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [amount, invoice.id, invoice.status, payeeName, shop?.upiPaymentsEnabled, upiId, upiIdIsValid]);

  let paymentMessage = "";
  if (invoice.status === "Paid") {
    paymentMessage = "This invoice is marked as paid. Scanning the QR will not change its status.";
  } else if (!shop?.upiPaymentsEnabled) {
    paymentMessage = "UPI payments are disabled in Payment Settings.";
  } else if (!upiId) {
    paymentMessage = "Add a UPI ID in Payment Settings to enable UPI payments.";
  } else if (qrDataUrl) {
    paymentMessage = "Scan to Pay";
  } else if (qrLoading) {
    paymentMessage = "Preparing payment QR code...";
  } else if (qrError) {
    paymentMessage = qrError;
  } else {
    paymentMessage = "Preparing payment QR code...";
  }

  async function downloadPdf() {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = 210;
    const left = 18;
    const right = 192;
    let y = 22;

    pdf.setFillColor(26, 40, 60);
    pdf.rect(0, 0, pageWidth, 8, "F");
    pdf.setTextColor(24, 35, 52);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);
    pdf.text(shop?.name || "Invoice", left, y);
    pdf.setFontSize(12);
    pdf.text("INVOICE", right, y, { align: "right" });
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);

    let shopDetailsY = y + 7;
    if (shop?.address) {
      pdf.text(pdf.splitTextToSize(shop.address, 90), left, shopDetailsY);
      shopDetailsY += 5;
    }
    if (shop?.phone) {
      pdf.text(`Phone: ${shop.phone}`, left, shopDetailsY);
    }

    pdf.text(`Invoice: ${invoice.id}`, right, y + 8, { align: "right" });
    pdf.text(`Date: ${invoice.date || "Not recorded"}`, right, y + 14, {
      align: "right",
    });
    pdf.text(`Order: ${invoice.orderId}`, right, y + 20, { align: "right" });

    y = Math.max(shopDetailsY, y + 24) + 9;
    pdf.setDrawColor(220, 225, 232);
    pdf.line(left, y, right, y);
    y += 11;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text("BILL TO", left, y);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text(invoice.customer, left, y + 7);
    if (order?.phone) {
      pdf.setFontSize(9);
      pdf.text(`Phone: ${order.phone}`, left, y + 13);
    }

    y += 25;
    pdf.setFillColor(240, 243, 247);
    pdf.roundedRect(left, y - 5, right - left, 11, 2, 2, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.text("SERVICE", left + 3, y + 2);
    pdf.text("QTY", 124, y + 2, { align: "right" });
    pdf.text("UNIT PRICE", 157, y + 2, { align: "right" });
    pdf.text("AMOUNT", right - 3, y + 2, { align: "right" });

    y += 13;
    pdf.setFont("helvetica", "normal");
    for (const item of items) {
      if (y > 255) {
        pdf.addPage();
        y = 20;
      }
      const description = getItemDescription(item);
      const lineAmount = getLineAmount(item);
      pdf.text(pdf.splitTextToSize(description, 85), left + 3, y);
      const garmentCount = item.totalGarmentCount ?? item.quantity;
      const totalWeight = item.totalWeight ?? item.weight;
      const quantityText = item.pricingType === "perKg"
        ? `${garmentCount ?? "-"} pcs, ${totalWeight ?? "-"} kg`
        : garmentCount === undefined ? "-" : String(garmentCount);
      pdf.text(quantityText, 124, y, {
        align: "right",
      });
      pdf.text(
        item.price === undefined
          ? "-"
          : `INR ${Number(item.price).toFixed(2)}${item.unit ? `/${item.unit}` : ""}`,
        157,
        y,
        { align: "right" },
      );
      pdf.text(
        lineAmount === null ? "-" : `INR ${lineAmount.toFixed(2)}`,
        right - 3,
        y,
        { align: "right" },
      );
      y += 9;
    }

    y += 6;
    pdf.setDrawColor(220, 225, 232);
    pdf.line(112, y, right, y);
    y += 8;
    pdf.setFont("helvetica", "normal");
    pdf.text("Subtotal", 130, y);
    pdf.text(
      subtotal === null ? "Not recorded" : `INR ${subtotal.toFixed(2)}`,
      right - 3,
      y,
      { align: "right" },
    );
    y += 9;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.text("Amount payable", 130, y);
    pdf.text(`INR ${amount.toFixed(2)}`, right - 3, y, { align: "right" });
    y += 12;
    pdf.setFontSize(10);
    pdf.text(`Payment status: ${invoice.status}`, 130, y);

    if (qrDataUrl) {
      y += 13;
      if (y > 205) {
        pdf.addPage();
        y = 20;
      }
      pdf.setFont("helvetica", "bold");
      pdf.text(
        invoice.status === "Paid" ? "Payment QR (invoice marked paid)" : "Scan to Pay",
        left,
        y + 6,
      );
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.text(`Pay to: ${payeeName}`, left, y + 13);
      pdf.text(`UPI ID: ${upiId}`, left, y + 19);
      pdf.text(`Payable: INR ${amount.toFixed(2)}`, left, y + 25);
      pdf.addImage(qrDataUrl, "PNG", left, y + 30, 46, 46);
    } else {
      y += 13;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.text(pdf.splitTextToSize(paymentMessage, 170), left, y);
    }

    pdf.save(`${invoice.id}.pdf`);
  }

  return (
    <div
      className="wm-invoice-preview fixed inset-0 z-[70] overflow-y-auto bg-black/70 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-preview-title"
    >
      <div className="wm-invoice-preview-content mx-auto max-w-4xl">
        <div className="wm-invoice-preview-actions mb-3 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={qrLoading}
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-bold disabled:opacity-60"
          >
            <Printer className="size-4" />
            Print invoice
          </button>
          <button
            type="button"
            disabled={qrLoading}
            onClick={downloadPdf}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-60"
          >
            <Download className="size-4" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-bold"
          >
            <X className="size-4" />
            Close preview
          </button>
        </div>

        <article className="wm-invoice-sheet rounded-3xl bg-white p-6 text-slate-900 shadow-2xl sm:p-10">
          <header className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-6">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Laundry service invoice
              </p>
              <h2 className="mt-2 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
                {shop?.name || "Shop name not configured"}
              </h2>
              {shop?.address ? (
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                  {shop.address}
                </p>
              ) : null}
              {shop?.phone ? (
                <p className="mt-1 text-sm text-slate-600">{shop.phone}</p>
              ) : null}
            </div>
            <div className="min-w-48 text-left sm:text-right">
              <h3 id="invoice-preview-title" className="text-sm font-bold uppercase tracking-widest text-slate-500">
                Invoice
              </h3>
              <p className="mt-1 break-all text-lg font-extrabold">{invoice.id}</p>
              <p className="mt-2 text-sm text-slate-600">
                Date: {invoice.date || "Not recorded"}
              </p>
              <p className="mt-1 text-sm text-slate-600">Order: {invoice.orderId}</p>
            </div>
          </header>

          <section className="grid gap-5 border-b border-slate-200 py-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Bill to
              </p>
              <p className="mt-2 font-bold">{invoice.customer}</p>
              {order?.phone ? (
                <p className="mt-1 text-sm text-slate-600">{order.phone}</p>
              ) : null}
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Payment status
              </p>
              <span className="mt-2 inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-bold">
                {invoice.status}
              </span>
            </div>
          </section>

          <section className="py-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-widest text-slate-500">
                    <th className="pb-3 font-bold">Garment / service</th>
                    <th className="pb-3 text-right font-bold">Count / weight</th>
                    <th className="pb-3 text-right font-bold">Unit price</th>
                    <th className="pb-3 text-right font-bold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={`${item.service || "service"}-${index}`} className="border-b border-slate-100">
                      <td className="py-4 font-semibold">
                        {item.garment ? (
                          <>
                            <span>{item.garment}</span>
                            <span className="ml-1 text-slate-500">· {item.service}</span>
                          </>
                        ) : item.service || "Service details unavailable"}
                        {item.unit ? (
                          <span className="ml-1 text-slate-500">/ {item.unit}</span>
                        ) : null}
                      </td>
                      <td className="py-4 text-right">
                        {item.pricingType === "perKg"
                          ? `${item.totalGarmentCount ?? item.quantity ?? "—"} pcs · ${item.totalWeight ?? item.weight ?? "—"} kg`
                          : item.totalGarmentCount ?? item.quantity ?? "—"}
                      </td>
                      <td className="py-4 text-right">
                        {typeof item.price === "number" ? formatRupees(item.price) : "—"}
                      </td>
                      <td className="py-4 text-right font-bold">
                        {getLineAmount(item) === null
                          ? "—"
                          : formatRupees(getLineAmount(item))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ml-auto mt-6 max-w-sm space-y-3">
              <div className="flex justify-between gap-4 text-sm text-slate-600">
                <span>Subtotal</span>
                <span>
                  {subtotal === null ? "Not recorded" : formatRupees(subtotal)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-slate-200 pt-4">
                <span className="font-bold">Amount payable</span>
                <span className="text-2xl font-extrabold tracking-tight">
                  {formatRupees(amount)}
                </span>
              </div>
            </div>
          </section>

          <section className="mt-2 grid items-center gap-5 rounded-2xl bg-slate-50 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-6">
            <div>
              <h3 className="text-base font-extrabold">Payment</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {paymentMessage}
              </p>
              {shop?.upiPaymentsEnabled && upiIdIsValid ? (
                <>
                  <p className="mt-1 text-sm text-slate-600">Pay to: {payeeName}</p>
                  <p className="mt-1 text-sm text-slate-600">UPI ID: {upiId}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Payable amount: {formatRupees(amount)}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    {invoice.status === "Paid"
                      ? "This QR contains the invoice amount. Do not pay again if payment is already complete."
                      : "Open your UPI app, scan the QR and confirm the payment. You can also pay using the UPI ID above."}
                  </p>
                </>
              ) : null}
              <p className="mt-3 text-xs text-slate-500">
                Scanning this QR code does not update the invoice status.
              </p>
            </div>
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`UPI payment QR code for ${formatRupees(amount)}`}
                className="mx-auto size-48 rounded-xl border border-slate-200 bg-white p-2 sm:mx-0"
              />
            ) : null}
          </section>
        </article>
      </div>
    </div>
  );
}

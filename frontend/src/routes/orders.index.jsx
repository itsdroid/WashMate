import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { InvoicePreview } from "@/components/billing/InvoicePreview";
import { useAppData } from "@/components/dashboard/AppData";
import { FilterPills } from "@/components/dashboard/FilterPills";
import { PageHeader, primaryButton } from "@/components/dashboard/PageHeader";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { orderStatuses } from "@/components/dashboard/data";
import { getWorkers } from "../services/api.js";
import { createInvoice, getInvoice, getInvoices } from "../services/invoices.js";

export function Orders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get("status");
  const query = searchParams.get("q") || "";
  const {
    orders,
    ordersLoading,
    ordersError,
    user,
    changeOrder,
    removeOrder,
    askToCancelOrder,
    rejectCancellationRequest,
  } = useAppData();
  const [actionError, setActionError] = useState("");
  const [invoicedOrderIds, setInvoicedOrderIds] = useState([]);
  const [invoiceIdsLoaded, setInvoiceIdsLoaded] = useState(false);
  const [invoiceLookupSucceeded, setInvoiceLookupSucceeded] = useState(false);
  const [invoicePreview, setInvoicePreview] = useState(null);
  const [creatingInvoiceId, setCreatingInvoiceId] = useState("");
  const [workers, setWorkers] = useState([]);
  const [invoicesByOrderId, setInvoicesByOrderId] = useState({});
  const orderFilterStatuses = [...orderStatuses, "Cancelled"];
  const status = orderFilterStatuses.find((value) => value === rawStatus) || "All";
  const searchTerm = query.trim().toLowerCase();

  useEffect(() => {
    async function loadOrderDetails() {
      try {
        const invoices = await getInvoices();
        const invoiceMap = {};
        for (const invoice of invoices) {
          if (!invoiceMap[invoice.orderId]) {
            invoiceMap[invoice.orderId] = invoice;
          }
        }
        setInvoicesByOrderId(invoiceMap);
        setInvoicedOrderIds(invoices.map((invoice) => invoice.orderId));
        setInvoiceLookupSucceeded(true);

        if (user.role === "owner") {
          const savedWorkers = await getWorkers();
          setWorkers(savedWorkers.filter((worker) => worker.accountStatus === "approved"));
        }
      } catch (requestError) {
        setActionError(
          requestError.response?.data?.message ||
            "Could not load invoice details.",
        );
      } finally {
        setInvoiceIdsLoaded(true);
      }
    }

    loadOrderDetails();
  }, [user.role]);

  let matchingOrders = orders;
  if (searchTerm) {
    matchingOrders = orders.filter((order) =>
      `${order.customer} ${order.id} ${order.service} ${(order.items || [])
        .map((item) => `${item.garment || ""} ${item.service || ""}`)
        .join(" ")}`
        .toLowerCase()
        .includes(searchTerm),
    );
  }

  let visibleOrders = matchingOrders;
  if (status !== "All") {
    visibleOrders = matchingOrders.filter((order) => order.status === status);
  }

  function updateFilters(nextStatus, nextQuery) {
    const params = {};
    if (nextStatus !== "All") params.status = nextStatus;
    if (nextQuery) params.q = nextQuery;
    setSearchParams(params, { replace: true });
  }

  async function saveStatus(id, nextStatus) {
    setActionError("");
    try {
      await changeOrder(id, { status: nextStatus });
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message || "Could not update order status.",
      );
    }
  }

  async function deleteOrder(id) {
    setActionError("");
    try {
      await removeOrder(id);
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message || "Could not delete the order.",
      );
    }
  }

  async function saveOrderDetails(id, changes) {
    setActionError("");
    return changeOrder(id, changes);
  }

  async function changePaymentStatus(id, paymentStatus) {
    setActionError("");
    return changeOrder(id, { paymentStatus });
  }

  async function cancelOrder(id, reason) {
    setActionError("");
    return changeOrder(id, { status: "Cancelled", cancellationReason: reason });
  }

  async function requestCancellation(id, reason) {
    setActionError("");
    return askToCancelOrder(id, reason);
  }

  async function rejectCancellation(id) {
    setActionError("");
    return rejectCancellationRequest(id);
  }

  async function openInvoicePreview(id) {
    setActionError("");
    try {
      const invoiceData = await getInvoice(id);
      setInvoicePreview(invoiceData);
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message || "Could not open the invoice.",
      );
    }
  }

  async function addInvoice(order) {
    setActionError("");
    setCreatingInvoiceId(order.id);
    try {
      const createdInvoices = await createInvoice({ orderId: order.id });
      const createdInvoice = createdInvoices[0];
      if (!createdInvoice) {
        setActionError("The invoice was not returned after it was created.");
        return;
      }

      setInvoicedOrderIds((currentIds) => [...currentIds, order.id]);
      setInvoicesByOrderId((currentInvoices) => ({
        ...currentInvoices,
        [order.id]: createdInvoice,
      }));
      try {
        const savedInvoice = await getInvoice(createdInvoice.id);
        setInvoicePreview(savedInvoice);
      } catch {
        setActionError("Invoice created. Open it from Billing to view the preview.");
      }
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message || "Could not create the invoice.",
      );
    } finally {
      setCreatingInvoiceId("");
    }
  }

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
          value={query}
          onChange={(event) => updateFilters(status, event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-hidden placeholder:text-muted-foreground"
        />
      </label>

      <FilterPills
        label="Filter by status"
        active={status}
        onSelect={(value) => updateFilters(value, query)}
        options={[
          { value: "All", count: matchingOrders.length },
          ...orderFilterStatuses.map((value) => ({
            value,
            count: matchingOrders.filter((order) => order.status === value)
              .length,
          })),
        ]}
      />

      {ordersError || actionError ? (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {actionError || ordersError}
        </p>
      ) : null}

      {ordersLoading ? (
        <p className="text-sm text-muted-foreground">Loading orders...</p>
      ) : (
        <RecentOrders
          orders={visibleOrders}
          title={status === "All" ? "All orders" : `${status} orders`}
          emptyText="No orders match this view."
          onStatusChange={saveStatus}
          onDelete={
            user.role === "owner" && invoiceLookupSucceeded
              ? deleteOrder
              : undefined
          }
          onCreateInvoice={
            invoiceLookupSucceeded ? addInvoice : undefined
          }
          invoicedOrderIds={invoicedOrderIds}
          invoiceIdsLoaded={invoiceIdsLoaded}
          invoiceBusyOrderId={creatingInvoiceId}
          user={user}
          workers={workers}
          invoicesByOrderId={invoicesByOrderId}
          onSave={user.role === "owner" ? saveOrderDetails : undefined}
          onPaymentStatusChange={changePaymentStatus}
          onCancel={user.role === "owner" ? cancelOrder : undefined}
          onCancellationRequest={
            user.role === "owner" ? undefined : requestCancellation
          }
          onRejectCancellation={
            user.role === "owner" ? rejectCancellation : undefined
          }
          onPreviewInvoice={openInvoicePreview}
        />
      )}
      {invoicePreview ? (
        <InvoicePreview
          invoiceData={invoicePreview}
          onClose={() => setInvoicePreview(null)}
        />
      ) : null}
    </>
  );
}

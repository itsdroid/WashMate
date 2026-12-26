import express from "express";
import Customer from "../models/Customer.js";
import Invoice from "../models/Invoice.js";
import Notification from "../models/Notification.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

const router = express.Router();
const orderStatuses = ["Pending", "Processing", "Ready", "Completed"];
const paymentStatuses = ["Paid", "Unpaid", "Overdue"];
const servicePrices = {
  "Wash & Fold": { perItemPrice: 60, perKgPrice: 60 },
  "Wash & Iron": { perItemPrice: 90, perKgPrice: 90 },
  "Only Iron / Pressing": { perItemPrice: 15, perKgPrice: null },
  "Hand Wash": { perItemPrice: 120, perKgPrice: 120 },
  "Dry Cleaning": { perItemPrice: 250, perKgPrice: null },
  "Stain Removal": { perItemPrice: 150, perKgPrice: null },
};
const garmentNames = [
  "Shirt",
  "Pant",
  "T-Shirt",
  "Lower",
  "Jacket",
  "Shoes",
  "Saree",
  "Other",
];

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

function priceOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: "Add at least one garment to the order" };
  }

  const combinedGroups = new Map();

  for (const item of items) {
    const servicePrice = Object.hasOwn(servicePrices, item?.service)
      ? servicePrices[item.service]
      : null;

    if (!servicePrice) {
      return { error: "Choose a valid laundry service for every garment" };
    }

    let pricingType = item.pricingType;
    let itemGarments = item.garments;
    let totalWeight = Number(item.totalWeight || 0);

    if (!Array.isArray(itemGarments)) {
      const garment = typeof item.garment === "string" && item.garment.trim()
        ? item.garment.trim()
        : "Other";
      const quantity = Number(item.quantity);

      if (!garmentNames.includes(garment)) {
        return { error: "Choose a valid garment type" };
      }

      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        return { error: "Garment quantity must be a whole number greater than 0" };
      }

      pricingType = pricingType === "perKg" || item.unit === "kg"
        ? "perKg"
        : "perItem";
      itemGarments = [{ garment, quantity }];
      totalWeight = pricingType === "perKg"
        ? Number(item.weight ?? quantity)
        : 0;
    }

    if (pricingType !== "perItem" && pricingType !== "perKg") {
      return { error: "Choose item-wise pricing or weight pricing" };
    }

    const rate = pricingType === "perKg"
      ? servicePrice.perKgPrice
      : servicePrice.perItemPrice;

    if (rate === null || rate === undefined) {
      return { error: "Weight pricing is not configured for this service" };
    }

    if (!Array.isArray(itemGarments) || itemGarments.length === 0) {
      return { error: "Add at least one garment to the order" };
    }

    const key = `${item.service}:${pricingType}`;
    let group = combinedGroups.get(key);
    if (!group) {
      group = {
        service: item.service,
        pricingType,
        rate,
        garments: new Map(),
        totalWeight: 0,
      };
      combinedGroups.set(key, group);
    }

    if (pricingType === "perKg") {
      if (!Number.isFinite(totalWeight) || totalWeight <= 0 || totalWeight > 10000) {
        return { error: "Total weight must be greater than 0 kg and no more than 10000 kg" };
      }
      group.totalWeight += totalWeight;
    }

    for (const selectedGarment of itemGarments) {
      const garment = selectedGarment.garment || selectedGarment.name;
      const quantity = Number(selectedGarment.quantity);

      if (!garmentNames.includes(garment)) {
        return { error: "Choose a valid garment type" };
      }

      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        return { error: "Garment quantity must be a whole number greater than 0" };
      }

      group.garments.set(
        garment,
        (group.garments.get(garment) || 0) + quantity,
      );
    }
  }

  const pricedItems = [...combinedGroups.values()].map((group) => {
    const garments = [...group.garments.entries()].map(([garment, quantity]) => ({
      garment,
      quantity,
    }));
    const totalGarmentCount = garments.reduce(
      (count, garment) => count + garment.quantity,
      0,
    );
    const itemTotal = group.pricingType === "perKg"
      ? group.totalWeight * group.rate
      : totalGarmentCount * group.rate;

    return {
      service: group.service,
      garments,
      totalGarmentCount,
      pricingType: group.pricingType,
      totalWeight: group.pricingType === "perKg" ? group.totalWeight : undefined,
      unit: group.pricingType === "perKg" ? "kg" : "piece",
      price: group.rate,
      total: roundMoney(itemTotal),
    };
  });
  const total = roundMoney(
    pricedItems.reduce((sum, item) => sum + item.total, 0),
  );

  return { items: pricedItems, total };
}

function getServiceSummary(items) {
  const serviceNames = [...new Set(items.map((item) => item.service))];
  return serviceNames.length > 1
    ? `${serviceNames[0]} +${serviceNames.length - 1} more`
    : serviceNames[0];
}

function createActivity(user, action, previousValue = "", newValue = "") {
  return {
    action,
    previousValue,
    newValue,
    userId: user._id,
    userName: user.name,
    createdAt: new Date(),
  };
}

function activityValue(value) {
  if (value === undefined || value === null || value === "") {
    return "None";
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  if (Array.isArray(value)) {
    return JSON.stringify(value);
  }

  return String(value);
}

async function createOrderId(businessId) {
  while (true) {
    const business = await User.findOneAndUpdate(
      { _id: businessId },
      [
        {
          $set: {
            lastOrderNumber: {
              $add: [{ $ifNull: ["$lastOrderNumber", 99] }, 1],
            },
          },
        },
      ],
      { returnDocument: "after", updatePipeline: true },
    );

    if (!business) {
      throw new Error("Business not found");
    }

    const orderId = `A-${business.lastOrderNumber}`;
    const existingOrder = await Order.exists({ businessId, id: orderId });

    if (!existingOrder) {
      return orderId;
    }
  }
}

async function formatOrders(orders, businessId) {
  if (orders.length === 0) {
    return [];
  }

  const orderIds = orders.map((order) => order.id);
  const workerIds = orders
    .map((order) => order.workerId)
    .filter((workerId) => workerId);
  const workers = await User.find(
    { _id: { $in: workerIds }, businessId },
    "name",
  ).lean();
  const workerNames = new Map(
    workers.map((worker) => [String(worker._id), worker.name]),
  );
  const invoices = await Invoice.find(
    { businessId, orderId: { $in: orderIds } },
    "orderId status",
  )
    .sort({ createdAt: -1 })
    .lean();
  const invoiceStatusesByOrder = new Map();

  for (const invoice of invoices) {
    if (!invoiceStatusesByOrder.has(invoice.orderId)) {
      invoiceStatusesByOrder.set(invoice.orderId, invoice.status);
    }
  }

  return orders.map((order) => {
    const orderData = order.toObject();
    const workerId = order.workerId ? String(order.workerId) : "";
    orderData.workerId = workerId;
    orderData.workerName = workerNames.get(workerId) || "";
    orderData.paymentStatus =
      invoiceStatusesByOrder.get(order.id) || order.paymentStatus || "Unpaid";
    return orderData;
  });
}

router.get("/", async (req, res) => {
  const filter = { businessId: req.user.businessId };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ orders: await formatOrders(orders, req.user.businessId) });
});

router.post("/", async (req, res) => {
  const pricingResult = priceOrderItems(req.body.items);
  if (pricingResult.error) {
    return res.status(400).json({ message: pricingResult.error });
  }

  let customerName = req.body.customer;
  let phone = req.body.phone;
  const customerId = req.body.customerId;

  if (customerId) {
    const customer = await Customer.findOne({
      _id: customerId,
      businessId: req.user.businessId,
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    customerName = customer.name;
    phone = phone || customer.phone;
  }

  let workerId;
  if (req.user.role === "owner") {
    workerId = req.body.workerId || undefined;
  }

  if (workerId) {
    const worker = await User.findOne({
      _id: workerId,
      businessId: req.user.businessId,
      role: { $in: ["staff", "worker"] },
      accountStatus: "approved",
      isActive: true,
    });

    if (!worker) {
      return res.status(400).json({ message: "Approved staff member not found" });
    }
  }

  const order = await Order.create({
    id: await createOrderId(req.user.businessId),
    customerId,
    customer: customerName,
    phone,
    service: getServiceSummary(pricingResult.items),
    items: pricingResult.items,
    amount: pricingResult.total,
    status: "Pending",
    paymentStatus: "Unpaid",
    priority: "Normal",
    notes: req.body.notes,
    workerId,
    dueDate: req.user.role === "owner" ? req.body.dueDate : undefined,
    businessId: req.user.businessId,
    activity: [createActivity(req.user, "Order created", "", "Pending")],
  });

  if (req.user.role !== "owner") {
    await Notification.create({
      businessId: req.user.businessId,
      type: "new-order",
      title: "New order created",
      message: `${order.id} was created by ${req.user.name}.`,
      orderId: order.id,
    });
  }

  const [orderData] = await formatOrders([order], req.user.businessId);
  res.status(201).json({ order: orderData });
});

router.patch("/:id/cancellation-request", async (req, res) => {
  if (req.user.role === "owner") {
    return res.status(403).json({ message: "Only staff can request cancellation" });
  }

  const reason = typeof req.body.reason === "string" ? req.body.reason.trim() : "";
  if (!reason) {
    return res.status(400).json({ message: "A cancellation reason is required" });
  }

  const order = await Order.findOne({
    id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  if (order.status === "Cancelled") {
    return res.status(400).json({ message: "This order has already been cancelled" });
  }

  order.cancellationRequest = {
    reason,
    requestedBy: req.user._id,
    requestedByName: req.user.name,
    requestedAt: new Date(),
    status: "Pending",
  };
  order.activity.push(
    createActivity(req.user, "Cancellation requested", "", reason),
  );
  await order.save();

  await Notification.create({
    businessId: req.user.businessId,
    type: "cancellation-request",
    title: "Order cancellation requested",
    message: `${req.user.name} requested cancellation of ${order.id}: ${reason}`,
    orderId: order.id,
  });

  const [orderData] = await formatOrders([order], req.user.businessId);
  res.json({ order: orderData });
});

router.patch("/:id/cancellation-request/reject", async (req, res) => {
  if (req.user.role !== "owner") {
    return res.status(403).json({ message: "Access denied" });
  }

  const order = await Order.findOne({
    id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  if (order.cancellationRequest?.status !== "Pending") {
    return res.status(400).json({ message: "There is no pending cancellation request" });
  }

  order.cancellationRequest.status = "Rejected";
  order.activity.push(
    createActivity(req.user, "Cancellation request rejected", "Pending", "Rejected"),
  );
  await order.save();

  const [orderData] = await formatOrders([order], req.user.businessId);
  res.json({ order: orderData });
});

router.get("/:id", async (req, res) => {
  const order = await Order.findOne({
    id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  const [orderData] = await formatOrders([order], req.user.businessId);
  res.json({ order: orderData });
});

router.patch("/:id", async (req, res) => {
  const order = await Order.findOne({
    id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  const isOwner = req.user.role === "owner";
  const staffFields = ["status", "paymentStatus"];

  if (!isOwner && Object.keys(req.body).some((field) => !staffFields.includes(field))) {
    return res.status(403).json({ message: "Staff can only update order and payment status" });
  }

  if (order.status === "Cancelled" && req.body.status && req.body.status !== "Cancelled") {
    return res.status(400).json({ message: "Cancelled orders cannot be reopened" });
  }

  let statusChangedTo = "";
  if (req.body.status !== undefined) {
    if (req.body.status === "Cancelled" && !isOwner) {
      return res.status(403).json({ message: "Staff cannot cancel orders" });
    }

    if (req.body.status !== "Cancelled" && !orderStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: "Order status is not valid" });
    }

    if (req.body.status === "Cancelled") {
      const reason = typeof req.body.cancellationReason === "string"
        ? req.body.cancellationReason.trim()
        : "";
      if (!reason) {
        return res.status(400).json({ message: "A cancellation reason is required" });
      }
      const previousReason = order.cancellationReason;
      order.cancellationReason = reason;
      if (previousReason !== reason) {
        order.activity.push(
          createActivity(
            req.user,
            "Cancellation reason recorded",
            activityValue(previousReason),
            reason,
          ),
        );
      }
      if (order.cancellationRequest?.status === "Pending") {
        order.cancellationRequest.status = "Approved";
      }
    }

    if (order.status !== req.body.status) {
      const previousStatus = order.status;
      order.status = req.body.status;
      statusChangedTo = order.status;
      order.activity.push(
        createActivity(req.user, "Order status updated", previousStatus, order.status),
      );
    }
  }

  let paymentStatusChanged = false;
  if (req.body.paymentStatus !== undefined) {
    if (!paymentStatuses.includes(req.body.paymentStatus)) {
      return res.status(400).json({ message: "Payment status is not valid" });
    }

    const latestInvoice = await Invoice.findOne({
      businessId: req.user.businessId,
      orderId: order.id,
    }).sort({ createdAt: -1 });
    const currentPaymentStatus = latestInvoice?.status || order.paymentStatus || "Unpaid";
    order.paymentStatus = currentPaymentStatus;

    if (currentPaymentStatus !== req.body.paymentStatus) {
      const previousPaymentStatus = currentPaymentStatus;
      order.paymentStatus = req.body.paymentStatus;
      paymentStatusChanged = true;
      order.activity.push(
        createActivity(
          req.user,
          "Payment status updated",
          previousPaymentStatus,
          order.paymentStatus,
        ),
      );
    }
  }

  if (isOwner) {
    const editableValues = { ...req.body };
    const hasGarmentItems = Array.isArray(req.body.items) &&
      req.body.items.some((item) => item?.garment);

    if (hasGarmentItems) {
      const pricingResult = priceOrderItems(req.body.items);
      if (pricingResult.error) {
        return res.status(400).json({ message: pricingResult.error });
      }

      editableValues.items = pricingResult.items;
      editableValues.service = getServiceSummary(pricingResult.items);
      editableValues.amount = pricingResult.total;
    }

    const editableFields = [
      "customer",
      "phone",
      "service",
      "items",
      "amount",
      "notes",
      "dueDate",
      "priority",
    ];

    for (const field of editableFields) {
      if (editableValues[field] === undefined) {
        continue;
      }

      const previousValue = order[field];
      const nextValue = field === "dueDate" && !req.body[field]
        ? null
        : editableValues[field];
      const hasChanged = field === "items"
        ? JSON.stringify(previousValue) !== JSON.stringify(nextValue)
        : String(previousValue ?? "") !== String(nextValue ?? "");

      if (hasChanged) {
        order[field] = nextValue;
        order.activity.push(
          createActivity(
            req.user,
            `${field} updated`,
            activityValue(previousValue),
            activityValue(nextValue),
          ),
        );
      }
    }

    if (order.customerId && (req.body.customer !== undefined || req.body.phone !== undefined)) {
      const customerUpdate = {};
      if (req.body.customer !== undefined) customerUpdate.name = order.customer;
      if (req.body.phone !== undefined) customerUpdate.phone = order.phone;
      await Customer.findOneAndUpdate(
        { _id: order.customerId, businessId: req.user.businessId },
        customerUpdate,
        { runValidators: true },
      );
    }

    if (req.body.customerId !== undefined) {
      const customer = req.body.customerId
        ? await Customer.findOne({
            _id: req.body.customerId,
            businessId: req.user.businessId,
          })
        : null;

      if (req.body.customerId && !customer) {
        return res.status(404).json({ message: "Customer not found" });
      }

      const nextCustomer = customer?.name || order.customer;
      const nextPhone = customer?.phone || order.phone;
      if (customer && (nextCustomer !== order.customer || nextPhone !== order.phone)) {
        order.activity.push(
          createActivity(
            req.user,
            "Customer details updated",
            `${order.customer}, ${order.phone || "no phone"}`,
            `${nextCustomer}, ${nextPhone || "no phone"}`,
          ),
        );
        order.customer = nextCustomer;
        order.phone = nextPhone;
        order.customerId = customer._id;
      }
    }

    if (req.body.workerId !== undefined) {
      const nextWorkerId = req.body.workerId || null;
      const currentWorkerId = order.workerId ? String(order.workerId) : "";
      const nextWorkerIdText = nextWorkerId ? String(nextWorkerId) : "";

      if (currentWorkerId !== nextWorkerIdText) {
        let nextWorkerName = "Unassigned";
        if (nextWorkerId) {
          const worker = await User.findOne({
            _id: nextWorkerId,
            businessId: req.user.businessId,
            role: { $in: ["staff", "worker"] },
            accountStatus: "approved",
            isActive: true,
          });

          if (!worker) {
            return res.status(400).json({ message: "Approved staff member not found" });
          }
          nextWorkerName = worker.name;
        }

        let previousWorkerName = "Unassigned";
        if (order.workerId) {
          const previousWorker = await User.findById(order.workerId);
          previousWorkerName = previousWorker?.name || "Unassigned";
        }

        order.workerId = nextWorkerId;
        order.activity.push(
          createActivity(
            req.user,
            "Order assignment updated",
            previousWorkerName,
            nextWorkerName,
          ),
        );
      }
    }
  }

  await order.save();

  if (paymentStatusChanged) {
    await Invoice.updateMany(
      { businessId: req.user.businessId, orderId: order.id },
      { status: order.paymentStatus },
    );
  }

  if (!isOwner && statusChangedTo === "Ready") {
    await Notification.create({
      businessId: req.user.businessId,
      type: "order-ready",
      title: "Order ready for pickup",
      message: `${order.id} was marked ready by ${req.user.name}.`,
      orderId: order.id,
    });
  }

  if (!isOwner && statusChangedTo === "Completed") {
    await Notification.create({
      businessId: req.user.businessId,
      type: "order-completed",
      title: "Order completed",
      message: `${order.id} was completed by ${req.user.name}.`,
      orderId: order.id,
    });
  }

  if (!isOwner && paymentStatusChanged && order.paymentStatus === "Paid") {
    await Notification.create({
      businessId: req.user.businessId,
      type: "payment-collected",
      title: "Payment collected",
      message: `${req.user.name} marked ${order.id} as paid.`,
      orderId: order.id,
    });
  }

  const [orderData] = await formatOrders([order], req.user.businessId);
  res.json({ order: orderData });
});

router.delete("/:id", async (req, res) => {
  if (req.user.role !== "owner") {
    return res.status(403).json({ message: "Access denied" });
  }

  const order = await Order.findOneAndDelete({
    id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json({ success: true });
});

export default router;

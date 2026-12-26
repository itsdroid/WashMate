import { randomBytes } from "node:crypto";
import express from "express";
import Invoice from "../models/Invoice.js";
import Notification from "../models/Notification.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

const router = express.Router();

function createInvoiceId() {
  const randomNumber = randomBytes(2).toString("hex").toUpperCase();
  return `INV-${Date.now()}-${randomNumber}`;
}

router.get("/", async (req, res) => {
  const filter = { businessId: req.user.businessId };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const invoices = await Invoice.find(filter).sort({ createdAt: -1 });
  res.json({ invoices });
});

router.post("/", async (req, res) => {
  const isOwner = req.user.role === "owner";
  const bodyFields = Object.keys(req.body);

  if (!isOwner && bodyFields.some((field) => !["orderId", "invoices"].includes(field))) {
    return res.status(403).json({ message: "Staff can only create a basic invoice" });
  }

  let invoiceDetails = req.body.invoices;
  if (!Array.isArray(invoiceDetails)) {
    invoiceDetails = [req.body];
  }

  if (invoiceDetails.length === 0) {
    return res.status(400).json({ message: "At least one invoice is required" });
  }

  const newInvoices = [];
  const staffOrderIds = new Set();
  for (const details of invoiceDetails) {
    if (!details || !details.orderId) {
      return res.status(400).json({ message: "Each invoice needs an orderId" });
    }

    if (!isOwner && Object.keys(details).some((field) => field !== "orderId")) {
      return res.status(403).json({ message: "Staff can only create a basic invoice" });
    }

    if (!isOwner && staffOrderIds.has(details.orderId)) {
      return res.status(400).json({ message: "An invoice already exists for this order" });
    }
    staffOrderIds.add(details.orderId);

    const order = await Order.findOne({
      id: details.orderId,
      businessId: req.user.businessId,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const existingInvoice = await Invoice.findOne({
      orderId: order.id,
      businessId: req.user.businessId,
    }).sort({ createdAt: -1 });

    if (!isOwner && existingInvoice) {
      return res.status(409).json({ message: "An invoice already exists for this order" });
    }

    newInvoices.push({
      id: isOwner && details.id ? details.id : createInvoiceId(),
      orderId: order.id,
      customer: isOwner ? details.customer || order.customer : order.customer,
      date: isOwner ? details.date : undefined,
      amount: order.amount,
      status: isOwner
        ? details.status || existingInvoice?.status || order.paymentStatus || "Unpaid"
        : "Unpaid",
      businessId: req.user.businessId,
    });
  }

  const invoices = await Invoice.insertMany(newInvoices);

  for (const invoice of invoices) {
    const order = await Order.findOne({
      id: invoice.orderId,
      businessId: req.user.businessId,
    });

    if (order && order.paymentStatus !== invoice.status) {
      const previousStatus = order.paymentStatus || "Unpaid";
      order.paymentStatus = invoice.status;
      order.activity.push({
        action: "Payment status updated",
        previousValue: previousStatus,
        newValue: invoice.status,
        userId: req.user._id,
        userName: req.user.name,
        createdAt: new Date(),
      });
      await order.save();
    }
  }

  res.status(201).json({ invoices });
});

router.get("/:id", async (req, res) => {
  const invoice = await Invoice.findOne({
    id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!invoice) {
    return res.status(404).json({ message: "Invoice not found" });
  }

  const order = await Order.findOne({
    id: invoice.orderId,
    businessId: req.user.businessId,
  });
  const shopOwner = req.user.role === "owner"
    ? req.user
    : await User.findOne({ _id: req.user.businessId, role: "owner" });
  const shop = {
    name: shopOwner?.shopName,
    address: shopOwner?.address,
    phone: shopOwner?.phone,
    upiId: shopOwner?.upiId,
    upiDisplayName: shopOwner?.upiDisplayName || shopOwner?.shopName,
    upiPaymentsEnabled: shopOwner?.upiPaymentsEnabled ?? Boolean(shopOwner?.upiId),
  };

  res.json({ invoice, order, shop });
});

router.patch("/:id", async (req, res) => {
  const update = {};
  const existingInvoice = await Invoice.findOne({
    id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!existingInvoice) {
    return res.status(404).json({ message: "Invoice not found" });
  }

  if (req.user.role !== "owner") {
    const allowedFields = ["status"];
    if (Object.keys(req.body).some((field) => !allowedFields.includes(field))) {
      return res.status(403).json({ message: "Staff can only update payment status" });
    }
  }

  if (req.body.customer !== undefined) update.customer = req.body.customer;
  if (req.body.date !== undefined) update.date = req.body.date;
  if (req.body.status !== undefined) update.status = req.body.status;

  if (req.body.orderId !== undefined) {
    const order = await Order.findOne({
      id: req.body.orderId,
      businessId: req.user.businessId,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    update.orderId = order.id;
    update.amount = order.amount;
  }

  if (req.body.amount !== undefined) {
    const orderId = req.body.orderId || existingInvoice.orderId;
    const order = await Order.findOne({
      id: orderId,
      businessId: req.user.businessId,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!Number.isFinite(Number(req.body.amount)) || Number(req.body.amount) !== order.amount) {
      return res.status(400).json({ message: "Invoice amount must match the order total" });
    }

    update.amount = order.amount;
  }

  const invoice = await Invoice.findOneAndUpdate(
    { id: req.params.id, businessId: req.user.businessId },
    update,
    { returnDocument: "after", runValidators: true },
  );

  if (!invoice) {
    return res.status(404).json({ message: "Invoice not found" });
  }

  if (update.status !== undefined) {
    const order = await Order.findOne({
      id: invoice.orderId,
      businessId: req.user.businessId,
    });

    await Invoice.updateMany(
      { orderId: invoice.orderId, businessId: req.user.businessId },
      { status: invoice.status },
    );

    if (order && order.paymentStatus !== invoice.status) {
      const previousStatus = order.paymentStatus || "Unpaid";
      order.paymentStatus = invoice.status;
      order.activity.push({
        action: "Payment status updated",
        previousValue: previousStatus,
        newValue: invoice.status,
        userId: req.user._id,
        userName: req.user.name,
        createdAt: new Date(),
      });
      await order.save();

      if (req.user.role !== "owner" && invoice.status === "Paid") {
        await Notification.create({
          businessId: req.user.businessId,
          type: "payment-collected",
          title: "Payment collected",
          message: `${req.user.name} marked ${order.id} as paid.`,
          orderId: order.id,
        });
      }
    }
  }

  res.json({ invoice });
});

router.delete("/:id", async (req, res) => {
  if (req.user.role !== "owner") {
    return res.status(403).json({ message: "Access denied" });
  }

  const invoice = await Invoice.findOneAndDelete({
    id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!invoice) {
    return res.status(404).json({ message: "Invoice not found" });
  }

  res.json({ success: true });
});

export default router;

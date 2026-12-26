import { randomBytes } from "node:crypto";
import express from "express";
import Invoice from "../models/Invoice.js";
import Order from "../models/Order.js";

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
  let invoiceDetails = req.body.invoices;
  if (!Array.isArray(invoiceDetails)) {
    invoiceDetails = [req.body];
  }

  if (invoiceDetails.length === 0) {
    return res.status(400).json({ message: "At least one invoice is required" });
  }

  const newInvoices = [];
  for (const details of invoiceDetails) {
    if (!details || !details.orderId) {
      return res.status(400).json({ message: "Each invoice needs an orderId" });
    }

    const order = await Order.findOne({
      id: details.orderId,
      businessId: req.user.businessId,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    newInvoices.push({
      id: details.id || createInvoiceId(),
      orderId: order.id,
      customer: details.customer || order.customer,
      date: details.date,
      amount: details.amount === undefined ? order.amount : details.amount,
      status: details.status || "Unpaid",
      businessId: req.user.businessId,
    });
  }

  const invoices = await Invoice.insertMany(newInvoices);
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

  res.json({ invoice });
});

router.patch("/:id", async (req, res) => {
  const update = {};

  if (req.body.customer !== undefined) update.customer = req.body.customer;
  if (req.body.date !== undefined) update.date = req.body.date;
  if (req.body.amount !== undefined) update.amount = req.body.amount;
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
  }

  const invoice = await Invoice.findOneAndUpdate(
    { id: req.params.id, businessId: req.user.businessId },
    update,
    { new: true, runValidators: true },
  );

  if (!invoice) {
    return res.status(404).json({ message: "Invoice not found" });
  }

  res.json({ invoice });
});

router.delete("/:id", async (req, res) => {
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

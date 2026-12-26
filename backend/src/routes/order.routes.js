import { randomBytes } from "node:crypto";
import express from "express";
import Customer from "../models/Customer.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

const router = express.Router();

function createOrderId() {
  const time = Date.now().toString().slice(-8);
  const randomNumber = randomBytes(2).toString("hex").toUpperCase();
  return `WM${time}${randomNumber}`;
}

router.get("/", async (req, res) => {
  const filter = { businessId: req.user.businessId };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.user.role === "worker") {
    filter.workerId = req.user._id;
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ orders });
});

router.post("/", async (req, res) => {
  let customerName = req.body.customer;
  let phone = req.body.phone;
  let customerId = req.body.customerId;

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

  let workerId = req.body.workerId;
  if (req.user.role === "worker") {
    workerId = req.user._id;
  }

  if (workerId) {
    const worker = await User.findOne({
      _id: workerId,
      businessId: req.user.businessId,
      role: "worker",
      isActive: true,
    });

    if (!worker) {
      return res.status(400).json({ message: "Worker not found" });
    }
  }

  const order = await Order.create({
    id: createOrderId(),
    customerId,
    customer: customerName,
    phone,
    service: req.body.service,
    items: req.body.items,
    amount: req.body.amount,
    status: req.body.status || "Pending",
    notes: req.body.notes,
    workerId,
    dueDate: req.body.dueDate,
    businessId: req.user.businessId,
  });

  res.status(201).json({ order });
});

router.get("/:id", async (req, res) => {
  const filter = {
    id: req.params.id,
    businessId: req.user.businessId,
  };

  if (req.user.role === "worker") {
    filter.workerId = req.user._id;
  }

  const order = await Order.findOne(filter);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json({ order });
});

router.patch("/:id", async (req, res) => {
  const filter = {
    id: req.params.id,
    businessId: req.user.businessId,
  };
  const update = {};

  if (req.user.role === "worker") {
    filter.workerId = req.user._id;
    if (req.body.status !== undefined) update.status = req.body.status;
    if (req.body.notes !== undefined) update.notes = req.body.notes;
  } else {
    if (req.body.customer !== undefined) update.customer = req.body.customer;
    if (req.body.customerId !== undefined) update.customerId = req.body.customerId;
    if (req.body.phone !== undefined) update.phone = req.body.phone;
    if (req.body.service !== undefined) update.service = req.body.service;
    if (req.body.items !== undefined) update.items = req.body.items;
    if (req.body.amount !== undefined) update.amount = req.body.amount;
    if (req.body.status !== undefined) update.status = req.body.status;
    if (req.body.notes !== undefined) update.notes = req.body.notes;
    if (req.body.workerId !== undefined) update.workerId = req.body.workerId;
    if (req.body.dueDate !== undefined) update.dueDate = req.body.dueDate;
  }

  if (update.customerId) {
    const customer = await Customer.findOne({
      _id: update.customerId,
      businessId: req.user.businessId,
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    update.customer = customer.name;
    update.phone = update.phone || customer.phone;
  }

  if (update.workerId) {
    const worker = await User.findOne({
      _id: update.workerId,
      businessId: req.user.businessId,
      role: "worker",
      isActive: true,
    });

    if (!worker) {
      return res.status(400).json({ message: "Worker not found" });
    }
  }

  const order = await Order.findOneAndUpdate(filter, update, {
    new: true,
    runValidators: true,
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json({ order });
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

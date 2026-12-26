import express from "express";
import Customer from "../models/Customer.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const customers = await Customer.find({
    businessId: req.user.businessId,
  }).sort({ name: 1 });

  res.json({ customers });
});

router.post("/", async (req, res) => {
  const customer = await Customer.create({
    name: req.body.name,
    phone: req.body.phone,
    email: req.body.email,
    address: req.body.address,
    notes: req.body.notes,
    businessId: req.user.businessId,
  });

  res.status(201).json({ customer });
});

router.get("/:id", async (req, res) => {
  const customer = await Customer.findOne({
    _id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!customer) {
    return res.status(404).json({ message: "Customer not found" });
  }

  res.json({ customer });
});

router.patch("/:id", async (req, res) => {
  if (req.user.role !== "owner") {
    return res.status(403).json({ message: "Access denied" });
  }

  const update = {};

  if (req.body.name !== undefined) update.name = req.body.name;
  if (req.body.phone !== undefined) update.phone = req.body.phone;
  if (req.body.email !== undefined) update.email = req.body.email;
  if (req.body.address !== undefined) update.address = req.body.address;
  if (req.body.notes !== undefined) update.notes = req.body.notes;

  const customer = await Customer.findOneAndUpdate(
    { _id: req.params.id, businessId: req.user.businessId },
    update,
    { new: true, runValidators: true },
  );

  if (!customer) {
    return res.status(404).json({ message: "Customer not found" });
  }

  res.json({ customer });
});

router.delete("/:id", async (req, res) => {
  if (req.user.role !== "owner") {
    return res.status(403).json({ message: "Access denied" });
  }

  const customer = await Customer.findOneAndDelete({
    _id: req.params.id,
    businessId: req.user.businessId,
  });

  if (!customer) {
    return res.status(404).json({ message: "Customer not found" });
  }

  res.json({ success: true });
});

export default router;

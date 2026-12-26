import { randomBytes, scryptSync } from "node:crypto";
import express from "express";
import User from "../models/User.js";

const router = express.Router();

function createPasswordHash(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

router.get("/", async (req, res) => {
  const workers = await User.find({
    businessId: req.user.businessId,
    role: { $in: ["staff", "worker"] },
    accountStatus: { $in: ["approved", "rejected", null] },
    isActive: true,
  }).sort({ name: 1 });

  res.json({ workers });
});

router.get("/pending", async (req, res) => {
  const workers = await User.find({
    businessId: req.user.businessId,
    role: "staff",
    accountStatus: "pending",
    isActive: true,
  }).sort({ createdAt: 1 });

  res.json({ workers });
});

router.patch("/:id/approve", async (req, res) => {
  const worker = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      businessId: req.user.businessId,
      role: "staff",
      accountStatus: "pending",
      isActive: true,
    },
    { accountStatus: "approved" },
    { returnDocument: "after", runValidators: true },
  );

  if (!worker) {
    return res.status(404).json({ message: "Pending staff request not found" });
  }

  res.json({ worker });
});

router.patch("/:id/reject", async (req, res) => {
  const worker = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      businessId: req.user.businessId,
      role: "staff",
      accountStatus: "pending",
      isActive: true,
    },
    { accountStatus: "rejected" },
    { returnDocument: "after", runValidators: true },
  );

  if (!worker) {
    return res.status(404).json({ message: "Pending staff request not found" });
  }

  res.json({ worker });
});

router.post("/", async (req, res) => {
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;
  const phone = req.body.phone;

  if (!name || !email || typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      message: "Name, email, and a password of at least 8 characters are required",
    });
  }

  const worker = await User.create({
    name,
    email,
    passwordHash: createPasswordHash(password),
    phone,
    role: "staff",
    accountStatus: "approved",
    businessId: req.user.businessId,
  });

  res.status(201).json({ worker });
});

router.get("/:id", async (req, res) => {
  const worker = await User.findOne({
    _id: req.params.id,
    businessId: req.user.businessId,
    role: { $in: ["staff", "worker"] },
    isActive: true,
  });

  if (!worker) {
    return res.status(404).json({ message: "Worker not found" });
  }

  res.json({ worker });
});

router.patch("/:id", async (req, res) => {
  const update = {};

  if (req.body.name !== undefined) update.name = req.body.name;
  if (req.body.email !== undefined) update.email = req.body.email;
  if (req.body.phone !== undefined) update.phone = req.body.phone;

  const worker = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      businessId: req.user.businessId,
      role: { $in: ["staff", "worker"] },
      isActive: true,
    },
    update,
    { new: true, runValidators: true },
  );

  if (!worker) {
    return res.status(404).json({ message: "Worker not found" });
  }

  res.json({ worker });
});

router.delete("/:id", async (req, res) => {
  const worker = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      businessId: req.user.businessId,
      role: { $in: ["staff", "worker"] },
      isActive: true,
    },
    { isActive: false },
    { new: true },
  );

  if (!worker) {
    return res.status(404).json({ message: "Worker not found" });
  }

  res.json({ success: true });
});

export default router;

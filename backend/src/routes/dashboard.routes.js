import express from "express";
import Invoice from "../models/Invoice.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const businessId = req.user.businessId;

  const totalOrders = await Order.countDocuments({ businessId });
  const pendingOrders = await Order.countDocuments({
    businessId,
    status: "Pending",
  });
  const processingOrders = await Order.countDocuments({
    businessId,
    status: "Processing",
  });
  const readyOrders = await Order.countDocuments({
    businessId,
    status: "Ready",
  });
  const completedOrders = await Order.countDocuments({
    businessId,
    status: "Completed",
  });

  const paidInvoices = await Invoice.find({ businessId, status: "Paid" });
  let revenue = 0;
  for (const invoice of paidInvoices) {
    revenue += invoice.amount;
  }

  const workerCount = await User.countDocuments({
    businessId,
    role: "worker",
    isActive: true,
  });
  const recentOrders = await Order.find({ businessId })
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    stats: {
      totalOrders,
      pendingOrders,
      processingOrders,
      readyOrders,
      completedOrders,
      revenue,
      workerCount,
    },
    recentOrders,
  });
});

export default router;

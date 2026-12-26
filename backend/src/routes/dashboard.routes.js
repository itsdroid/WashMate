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
    role: { $in: ["staff", "worker"] },
    accountStatus: { $in: ["approved", null] },
    isActive: true,
  });
  const recentOrders = await Order.find({ businessId })
    .sort({ createdAt: -1 })
    .limit(5);
  const orderIds = recentOrders.map((order) => order.id);
  const recentInvoices = await Invoice.find(
    { businessId, orderId: { $in: orderIds } },
    "orderId status",
  )
    .sort({ createdAt: -1 })
    .lean();
  const paymentStatuses = new Map();

  for (const invoice of recentInvoices) {
    if (!paymentStatuses.has(invoice.orderId)) {
      paymentStatuses.set(invoice.orderId, invoice.status);
    }
  }

  const assignedStaffIds = recentOrders
    .map((order) => order.workerId)
    .filter((workerId) => workerId);
  const assignedStaff = await User.find(
    { _id: { $in: assignedStaffIds }, businessId },
    "name",
  ).lean();
  const staffNames = new Map(
    assignedStaff.map((worker) => [String(worker._id), worker.name]),
  );
  const formattedOrders = recentOrders.map((order) => {
    const orderData = order.toObject();
    const workerId = order.workerId ? String(order.workerId) : "";
    orderData.workerId = workerId;
    orderData.workerName = staffNames.get(workerId) || "";
    orderData.paymentStatus =
      paymentStatuses.get(order.id) || order.paymentStatus || "Unpaid";
    return orderData;
  });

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
    recentOrders: formattedOrders,
  });
});

export default router;

import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Frontend and backend connected successfully!",
    data: {
      app: "WashMate",
      version: "1.0.0",
      owner: "Shubham",
      totalOrders: 125,
      completedOrders: 98,
      pendingOrders: 27,
      revenue: 25000,
      status: "Connected",
    },
  });
});

export default router;
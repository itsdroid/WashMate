import express from "express";
import Notification from "../models/Notification.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const notifications = await Notification.find({
    businessId: req.user.businessId,
  })
    .sort({ createdAt: -1 })
    .limit(30);

  res.json({ notifications });
});

router.patch("/read-all", async (req, res) => {
  await Notification.updateMany(
    { businessId: req.user.businessId, read: false },
    { read: true },
  );

  res.json({ success: true });
});

router.patch("/:id/read", async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, businessId: req.user.businessId },
    { read: true },
    { returnDocument: "after" },
  );

  if (!notification) {
    return res.status(404).json({ message: "Notification not found" });
  }

  res.json({ notification });
});

export default router;

import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    customer: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    service: { type: String, required: true, trim: true },
    items: [
      {
        garment: { type: String, trim: true },
        garments: [
          {
            garment: { type: String, trim: true },
            quantity: { type: Number, min: 0 },
          },
        ],
        service: { type: String, trim: true },
        quantity: { type: Number, min: 0 },
        totalGarmentCount: { type: Number, min: 0 },
        pricingType: { type: String, enum: ["perPiece", "perItem", "perKg"] },
        weight: { type: Number, min: 0 },
        totalWeight: { type: Number, min: 0 },
        unit: { type: String, trim: true },
        price: { type: Number, min: 0 },
        total: { type: Number, min: 0 },
      },
    ],
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Ready", "Completed", "Cancelled"],
      default: "Pending",
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Unpaid", "Overdue"],
      default: "Unpaid",
    },
    priority: {
      type: String,
      enum: ["Low", "Normal", "High"],
      default: "Normal",
    },
    cancellationReason: { type: String, trim: true },
    cancellationRequest: {
      reason: { type: String, trim: true },
      requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      requestedByName: { type: String, trim: true },
      requestedAt: Date,
      status: { type: String, enum: ["Pending", "Approved", "Rejected"] },
    },
    activity: [
      {
        action: { type: String, required: true },
        previousValue: { type: String, default: "" },
        newValue: { type: String, default: "" },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        userName: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    notes: { type: String, trim: true },
    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    dueDate: Date,
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

orderSchema.index({ businessId: 1, id: 1 }, { unique: true });

export default mongoose.model("Order", orderSchema);

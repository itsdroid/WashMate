import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    customer: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    service: { type: String, required: true, trim: true },
    items: [{ service: String, quantity: Number, unit: String, price: Number }],
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Ready", "Completed"],
      default: "Pending",
    },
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

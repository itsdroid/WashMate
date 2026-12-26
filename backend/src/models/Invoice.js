import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    orderId: {
      type: String,
      required: true,
    },
    customer: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: String,
      default: () => new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
      }),
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Paid", "Unpaid", "Overdue"],
      default: "Unpaid",
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

invoiceSchema.index({ businessId: 1, id: 1 }, { unique: true });

export default mongoose.model("Invoice", invoiceSchema);

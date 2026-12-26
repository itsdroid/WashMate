import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, trim: true },
    upiId: { type: String, trim: true, maxlength: 100 },
    upiDisplayName: { type: String, trim: true, maxlength: 70 },
    upiPaymentsEnabled: { type: Boolean },
    lastOrderNumber: { type: Number, min: 99 },
    shopName: { type: String, trim: true },
    address: { type: String, trim: true },
    openingHours: { type: String, trim: true },
    notifyReady: { type: Boolean, default: false },
    dailySummary: { type: Boolean, default: false },
    signupAccessTokenUsed: { type: Boolean, select: false },
    invitationCode: { type: String, uppercase: true, trim: true, unique: true, sparse: true },
    role: {
      type: String,
      enum: ["owner", "staff", "worker"],
      default: "owner",
    },
    accountStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (document, user) => {
        delete user.passwordHash;
        delete user.signupAccessTokenUsed;
        delete user.__v;
        return user;
      },
    },
  },
);

userSchema.index(
  { signupAccessTokenUsed: 1 },
  { unique: true, partialFilterExpression: { signupAccessTokenUsed: true } },
);

export default mongoose.model("User", userSchema);

import { createHmac, timingSafeEqual } from "node:crypto";
import User from "../models/User.js";

export function createToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }

  const tokenData = {
    userId: user._id.toString(),
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const payload = Buffer.from(JSON.stringify(tokenData)).toString("base64url");
  const signature = createHmac("sha256", process.env.JWT_SECRET)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export async function authenticate(req, res, next) {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is required");
    }

    const authorization = req.get("authorization") || "";
    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const token = authorization.slice(7);
    const tokenParts = token.split(".");
    if (tokenParts.length !== 2) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const payload = tokenParts[0];
    const signature = tokenParts[1];
    const expectedSignature = createHmac("sha256", process.env.JWT_SECRET)
      .update(payload)
      .digest();
    const receivedSignature = Buffer.from(signature, "base64url");

    if (
      receivedSignature.length !== expectedSignature.length ||
      !timingSafeEqual(receivedSignature, expectedSignature)
    ) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const tokenData = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (tokenData.expiresAt < Date.now()) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const user = await User.findOne({ _id: tokenData.userId, isActive: true });
    if (!user) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const staffIsNotApproved =
      user.role === "staff" && user.accountStatus !== "approved";
    const oldWorkerWasRejected =
      user.role === "worker" && ["pending", "rejected"].includes(user.accountStatus);

    if (staffIsNotApproved || oldWorkerWasRejected) {
      return res.status(403).json({ message: "Staff account is not approved" });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

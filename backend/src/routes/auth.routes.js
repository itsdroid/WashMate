import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import express from "express";
import { authenticate, createToken } from "../middleware/auth.middleware.js";
import User from "../models/User.js";

const router = express.Router();

function createPasswordHash(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

router.post("/register", async (req, res) => {
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;
  const phone = req.body.phone;

  if (!name || !email || typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      message: "Name, email, and a password of at least 8 characters are required",
    });
  }

  const owner = new User({
    name,
    email,
    passwordHash: createPasswordHash(password),
    phone,
    role: "owner",
  });
  owner.businessId = owner._id;
  await owner.save();

  const token = createToken(owner);
  res.status(201).json({ user: owner, token });
});

router.post("/login", async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  if (!email || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({
    email: String(email).toLowerCase(),
    isActive: true,
  }).select("+passwordHash");

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const passwordParts = user.passwordHash.split(":");
  if (passwordParts.length !== 2) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const salt = passwordParts[0];
  const savedHash = Buffer.from(passwordParts[1], "hex");
  const enteredHash = scryptSync(password, salt, 64);

  if (
    savedHash.length !== enteredHash.length ||
    !timingSafeEqual(savedHash, enteredHash)
  ) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = createToken(user);
  res.json({ user, token });
});

router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

export default router;

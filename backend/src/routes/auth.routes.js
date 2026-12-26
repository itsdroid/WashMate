import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import express from "express";
import { authenticate, createToken } from "../middleware/auth.middleware.js";
import User from "../models/User.js";

const router = express.Router();
const upiIdPattern = /^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$/;

function createPasswordHash(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function createInvitationCode() {
  let invitationCode = "";
  let codeExists = true;

  while (codeExists) {
    invitationCode = `WASH-${randomBytes(4).toString("hex").slice(0, 6).toUpperCase()}`;
    codeExists = Boolean(await User.exists({ invitationCode }));
  }

  return invitationCode;
}

function getConfiguredSignupTokens() {
  const rawTokens = process.env.SIGNUP_ACCESS_TOKENS || "";
  const tokenParts = rawTokens.split(",");
  const tokens = [];

  for (const part of tokenParts) {
    const trimmedToken = part.trim();
    if (trimmedToken) {
      tokens.push(trimmedToken);
    }
  }

  return tokens;
}

function hashAccessToken(accessToken) {
  return createHash("sha256").update(accessToken).digest("hex");
}

function isConfiguredSignupToken(accessToken, configuredTokens) {
  const enteredTokenBuffer = Buffer.from(accessToken);
  let matches = false;

  for (const configuredToken of configuredTokens) {
    const configuredTokenBuffer = Buffer.from(configuredToken);
    if (
      enteredTokenBuffer.length === configuredTokenBuffer.length &&
      timingSafeEqual(enteredTokenBuffer, configuredTokenBuffer)
    ) {
      matches = true;
    }
  }

  return matches;
}

async function registerOwner(req, res) {
  const configuredTokens = getConfiguredSignupTokens();
  const accessToken = req.body.accessToken;

  if (configuredTokens.length === 0) {
    return res.status(503).json({ message: "Sign-up access tokens are not configured" });
  }

  if (typeof accessToken !== "string" || !accessToken.trim()) {
    return res.status(403).json({ message: "A valid sign-up access token is required" });
  }

  const cleanedAccessToken = accessToken.trim();
  const accessTokenMatches = isConfiguredSignupToken(
    cleanedAccessToken,
    configuredTokens,
  );

  if (!accessTokenMatches) {
    return res.status(403).json({ message: "A valid sign-up access token is required" });
  }

  const accessTokenHash = hashAccessToken(cleanedAccessToken);
  const tokenWasUsed = await User.exists({
    signupAccessTokenHash: accessTokenHash,
  });
  if (tokenWasUsed) {
    return res.status(403).json({ message: "This sign-up access token has already been used" });
  }

  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;
  const phone = req.body.phone;
  const shopName = req.body.shopName;
  const address = req.body.address;
  const openingHours = req.body.openingHours;
  const emailIsValid =
    typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !emailIsValid ||
    typeof shopName !== "string" ||
    !shopName.trim() ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res.status(400).json({
      message: "Your name, shop name, email, and a password of at least 8 characters are required",
    });
  }

  const owner = new User({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: createPasswordHash(password),
    phone: typeof phone === "string" ? phone.trim() : "",
    shopName: shopName.trim(),
    address: typeof address === "string" ? address.trim() : "",
    openingHours: typeof openingHours === "string" ? openingHours.trim() : "",
    signupAccessTokenHash: accessTokenHash,
    invitationCode: await createInvitationCode(),
    role: "owner",
    accountStatus: "approved",
  });
  owner.businessId = owner._id;
  try {
    await owner.save();
  } catch (error) {
    if (
      error.code === 11000 &&
      (error.keyPattern?.signupAccessTokenHash ||
        error.keyValue?.signupAccessTokenHash)
    ) {
      return res.status(403).json({ message: "This sign-up access token has already been used" });
    }
    if (
      error.code === 11000 &&
      (error.keyPattern?.email || error.keyValue?.email)
    ) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    throw error;
  }

  const token = createToken(owner);
  res.status(201).json({ user: owner, token });
}

router.post("/register-owner", registerOwner);
router.post("/register", registerOwner);

router.post("/register-staff", async (req, res) => {
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;
  const enteredCode = req.body.invitationCode;
  const emailIsValid =
    typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !emailIsValid ||
    typeof password !== "string" ||
    password.length < 8 ||
    typeof enteredCode !== "string" ||
    !enteredCode.trim()
  ) {
    return res.status(400).json({
      message: "Name, email, password, and shop invitation code are required",
    });
  }

  const owner = await User.findOne({
    invitationCode: enteredCode.trim().toUpperCase(),
    role: "owner",
    accountStatus: { $in: ["approved", null] },
    isActive: true,
  });

  if (!owner) {
    return res.status(404).json({ message: "Shop invitation code was not found" });
  }

  const staff = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: createPasswordHash(password),
    role: "staff",
    accountStatus: "pending",
    businessId: owner.businessId,
  });

  res.status(201).json({
    message: "Your request was sent to the shop owner for approval",
    user: staff,
  });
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

  const staffIsNotApproved =
    user.role === "staff" && user.accountStatus !== "approved";
  const oldWorkerWasRejected =
    user.role === "worker" && ["pending", "rejected"].includes(user.accountStatus);

  if (staffIsNotApproved || oldWorkerWasRejected) {
    const message =
      user.accountStatus === "pending"
        ? "Your account is waiting for owner approval"
        : "Your staff request was rejected";
    return res.status(403).json({ message });
  }

  const token = createToken(user);
  res.json({ user, token });
});

router.get("/me", authenticate, async (req, res) => {
  if (req.user.role === "owner" && !req.user.invitationCode) {
    const invitationCode = await createInvitationCode();
    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user._id, invitationCode: { $exists: false } },
      { invitationCode },
      { returnDocument: "after", runValidators: true },
    );
    req.user = updatedUser || (await User.findById(req.user._id));
  }

  res.json({ user: req.user });
});

router.patch("/me", authenticate, async (req, res) => {
  if (req.user.role !== "owner") {
    return res.status(403).json({ message: "Access denied" });
  }

  const update = {};
  const fields = ["name", "phone", "shopName", "address", "openingHours"];

  if (
    (req.body.name !== undefined &&
      (typeof req.body.name !== "string" || !req.body.name.trim())) ||
    (req.body.shopName !== undefined &&
      (typeof req.body.shopName !== "string" || !req.body.shopName.trim()))
  ) {
    return res.status(400).json({ message: "Owner and shop names are required" });
  }

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      update[field] = req.body[field];
    }
  }

  if (req.body.upiId !== undefined) {
    if (typeof req.body.upiId !== "string") {
      return res.status(400).json({ message: "Enter a valid UPI ID" });
    }

    const upiId = req.body.upiId.trim();
    if (upiId.length > 100) {
      return res.status(400).json({ message: "UPI ID must be 100 characters or fewer" });
    }
    if (upiId && !upiIdPattern.test(upiId)) {
      return res.status(400).json({ message: "Enter a valid UPI ID, such as name@bank" });
    }

    update.upiId = upiId;
  }

  if (req.body.upiDisplayName !== undefined) {
    if (typeof req.body.upiDisplayName !== "string") {
      return res.status(400).json({ message: "Enter a valid UPI payee name" });
    }

    update.upiDisplayName = req.body.upiDisplayName.trim();
    if (update.upiDisplayName.length > 70) {
      return res.status(400).json({ message: "UPI payee name must be 70 characters or fewer" });
    }
  }

  if (req.body.upiPaymentsEnabled !== undefined) {
    if (typeof req.body.upiPaymentsEnabled !== "boolean") {
      return res.status(400).json({ message: "UPI payment setting must be enabled or disabled" });
    }

    update.upiPaymentsEnabled = req.body.upiPaymentsEnabled;
  }

  const upiPaymentsEnabled = req.body.upiPaymentsEnabled ?? req.user.upiPaymentsEnabled;
  const upiId = req.body.upiId === undefined ? req.user.upiId : req.body.upiId.trim();
  const upiDisplayName = req.body.upiDisplayName === undefined
    ? req.user.upiDisplayName || req.user.shopName
    : req.body.upiDisplayName.trim() || req.user.shopName;

  if (upiPaymentsEnabled && (!upiId || !upiIdPattern.test(upiId))) {
    return res.status(400).json({
      message: "Enter a valid UPI ID before enabling invoice payments",
    });
  }

  if (upiPaymentsEnabled && !upiDisplayName) {
    return res.status(400).json({
      message: "Enter a UPI payee name before enabling invoice payments",
    });
  }

  if (req.body.notifyReady !== undefined) update.notifyReady = req.body.notifyReady;
  if (req.body.dailySummary !== undefined) update.dailySummary = req.body.dailySummary;

  const user = await User.findByIdAndUpdate(req.user._id, update, {
    new: true,
    runValidators: true,
  });

  res.json({ user });
});

export default router;

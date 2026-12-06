const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../../utils/sendEmail");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

const generateVerificationToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1h" });

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildIdentifierQuery = identifier => ({
  $or: [
    { email: identifier.toLowerCase() },
    { username: new RegExp(`^${escapeRegex(identifier)}$`, "i") }
  ]
});

const getServerBaseUrl = req => {
  if (process.env.SERVER_URL) {
    return process.env.SERVER_URL;
  }

  if (req) {
    const forwardedProto = req.headers["x-forwarded-proto"];
    const protocol = forwardedProto || req.protocol || "http";
    const host = req.get("host");

    if (host) {
      return `${protocol}://${host}`;
    }
  }

  return `http://localhost:${process.env.PORT || 5000}`;
};

const getClientBaseUrl = () => process.env.CLIENT_URL || "http://localhost:5173";

const sendVerificationEmail = async (user, req) => {
  const verifyToken = generateVerificationToken(user._id);
  const verificationUrl = `${getServerBaseUrl(req)}/api/auth/verify/${verifyToken}`;

  await sendEmail({
    to: user.email,
    subject: "Verify Email",
    text: `Please verify your email address by opening this link: ${verificationUrl}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <p>Hello ${user.name || "there"},</p>
        <p>Please verify your email address to complete your WonderStore account setup.</p>
        <p><a href="${verificationUrl}">Verify email</a></p>
        <p>If you did not create this account, you can ignore this message.</p>
      </div>
    `
  });
};

const sendWelcomeEmail = async user => {
  await sendEmail({
    to: user.email,
    subject: "Welcome to WonderStore",
    text: `Hi ${user.name}, welcome to WonderStore. Your email has been verified successfully.`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <p>Hi ${user.name},</p>
        <p>Welcome to WonderStore. Your email has been verified successfully.</p>
        <p>You can now log in and continue shopping.</p>
      </div>
    `
  });
};

const renderVerificationPage = ({ title, message, actionUrl, actionLabel, tone = "success" }) => `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${title}</title>
      <style>
        body {
          margin: 0;
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 24px;
          background: #f5efe8;
          font-family: Arial, sans-serif;
          color: #24303a;
        }
        .card {
          width: min(520px, 100%);
          padding: 32px 28px;
          border-radius: 24px;
          background: #fffaf4;
          box-shadow: 0 20px 50px rgba(36, 48, 58, 0.12);
          border: 1px solid rgba(36, 48, 58, 0.08);
        }
        .eyebrow {
          margin: 0 0 12px;
          color: #7c4a25;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }
        h1 {
          margin: 0 0 14px;
          font-size: 32px;
          line-height: 1;
        }
        p {
          margin: 0 0 12px;
          line-height: 1.6;
        }
        .note {
          color: #6b6259;
          font-size: 14px;
        }
        .button {
          display: inline-block;
          margin-top: 12px;
          padding: 12px 18px;
          border-radius: 999px;
          text-decoration: none;
          color: #fff;
          background: ${tone === "success" ? "linear-gradient(135deg, #203245, #b86a2f)" : "linear-gradient(135deg, #7a2830, #a24a3b)"};
          font-weight: 700;
        }
      </style>
    </head>
    <body>
      <section class="card">
        <p class="eyebrow">WonderStore verification</p>
        <h1>${title}</h1>
        <p>${message}</p>
        <p class="note">If WonderStore is already open in another tab or device, you can return there and continue without opening a fresh login page.</p>
        ${actionUrl ? `<a class="button" href="${actionUrl}">${actionLabel}</a>` : ""}
      </section>
    </body>
  </html>
`;

exports.getCurrentUser = async (req, res) => {
  const user = await User.findById(req.user).select("-password");

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
};

exports.verifyEmail = async (req, res) => {
  const token = req.params.token;

  if (!token) {
    return res.status(400).json({ message: "Verification token is required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();
    await sendWelcomeEmail(user);
    return res.status(200).send(renderVerificationPage({
      title: "Email verified",
      message: "Your email has been verified successfully. You can now return to WonderStore and log in from the tab you already have open.",
      actionUrl: getClientBaseUrl(),
      actionLabel: "Open WonderStore"
    }));
  } catch (error) {
    const message = error.name === "TokenExpiredError"
      ? "Verification token has expired"
      : "Invalid verification token";

    return res.status(400).send(renderVerificationPage({
      title: "Verification failed",
      message,
      actionUrl: getClientBaseUrl(),
      actionLabel: "Back to WonderStore",
      tone: "error"
    }));
  }
};

exports.resendVerification = async (req, res) => {
  const rawIdentifier = req.body?.identifier;
  const trimmedIdentifier = rawIdentifier?.trim();

  if (!trimmedIdentifier) {
    return res.status(400).json({ message: "Email or username is required" });
  }

  const user = await User.findOne(buildIdentifierQuery(trimmedIdentifier));

  if (!user) {
    return res.json({
      message: "If that account exists, a new verification email has been prepared."
    });
  }

  if (user.isVerified) {
    return res.json({ message: "This account is already verified." });
  }

  try {
    await sendVerificationEmail(user, req);
  } catch (error) {
    return res.status(500).json({
      message: "Unable to send verification email right now"
    });
  }

  res.json({
    message: "If that account exists, a fresh verification email has been sent."
  });
};

exports.logoutUser = async (req, res) => {
  res.json({ message: "Logout successful" });
};

exports.forgotPassword = async (req, res) => {
  const rawIdentifier = req.body?.identifier;
  const trimmedIdentifier = rawIdentifier?.trim();

  if (!trimmedIdentifier) {
    return res.status(400).json({ message: "Email or username is required" });
  }

  const user = await User.findOne(buildIdentifierQuery(trimmedIdentifier));

  if (!user) {
    return res.json({
      message: "If that account exists, a password reset link has been prepared."
    });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const hashedResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  user.passwordResetToken = hashedResetToken;
  user.passwordResetExpires = Date.now() + 1000 * 60 * 30;
  await user.save();

  const clientBaseUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const resetUrl = `${clientBaseUrl}/reset-password/${resetToken}`;

  try {
    await sendEmail({
      to: user.email,
      subject: "Reset your password",
      text: `Use this link to reset your password: ${resetUrl}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h2>Reset your password</h2>
          <p>We received a request to reset your password.</p>
          <p>
            <a href="${resetUrl}">Click here to reset your password</a>
          </p>
          <p>This link expires in 30 minutes.</p>
        </div>
      `
    });
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return res.status(500).json({
      message: "Unable to send reset email right now"
    });
  }

  res.json({
    message: "If that account exists, a password reset link has been sent."
  });
};

exports.resetPassword = async (req, res) => {
  const token = req.params.token;
  const password = req.body?.password;

  if (!token || !password) {
    return res.status(400).json({ message: "Reset token and new password are required" });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const hashedResetToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedResetToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    return res.status(400).json({ message: "Reset link is invalid or has expired" });
  }

  user.password = await bcrypt.hash(password, 10);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.json({ message: "Password reset successful. You can now log in." });
};

// Register
exports.registerUser = async (req, res) => {
  const { name, username, email, password } = req.body || {};
  const trimmedName = name?.trim();
  const trimmedUsername = username?.trim();
  const normalizedUsername = trimmedUsername?.toLowerCase();
  const normalizedEmail = email?.trim().toLowerCase();

  if (!trimmedName || !normalizedUsername || !normalizedEmail || !password) {
    res.status(400);
    throw new Error("Username, name, email, and password are required");
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters");
  }

  const usernameExists = await User.findOne({
    username: new RegExp(`^${escapeRegex(trimmedUsername)}$`, "i")
  });
  if (usernameExists) {
    return res.status(400).json({ message: "Username already exists" });
  }

  const userExists = await User.findOne({ email: normalizedEmail });
  if (userExists) return res.status(400).json({ message: "User exists" });

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name: trimmedName,
    username: normalizedUsername,
    email: normalizedEmail,
    password: hashedPassword
  });

  let verificationEmailSent = true;

  try {
    await sendVerificationEmail(user, req);
  } catch (error) {
    verificationEmailSent = false;
    console.error("Verification email could not be sent for a newly registered user.");
  }

  res.status(201).json({
    _id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    isAdmin: user.isAdmin,
    isVerified: user.isVerified,
    emailSent: verificationEmailSent,
    message: verificationEmailSent
      ? "Account created. Please verify your email before logging in."
      : "Account created, but the verification email could not be sent. Request another verification email before logging in."
  });
};

// Login
exports.loginUser = async (req, res) => {
  const { email, username, identifier, password } = req.body || {};
  const rawIdentifier = identifier || email || username;
  const trimmedIdentifier = rawIdentifier?.trim();

  if (!trimmedIdentifier || !password) {
    return res.status(400).json({ message: "Email or username and password are required" });
  }

  const user = await User.findOne(buildIdentifierQuery(trimmedIdentifier));

  if (user && await bcrypt.compare(password, user.password)) {
    if (user.isVerified === false) {
      return res.status(403).json({
        message: "Please verify your email before logging in.",
        requiresVerification: true,
        email: user.email,
        username: user.username
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      isAdmin: user.isAdmin,
      isVerified: user.isVerified,
      token: generateToken(user._id)
    });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
};

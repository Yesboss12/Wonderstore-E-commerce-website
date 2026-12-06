const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("../config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 5000;

const configuredOrigins = (process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || "")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

const isLocalOrigin = origin => {
  if (!origin) {
    return true;
  }

  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

app.use(cors({
  origin(origin, callback) {
    const isAllowedConfiguredOrigin = !configuredOrigins.length || configuredOrigins.includes(origin);
    const isAllowedDevelopmentOrigin = process.env.NODE_ENV !== "production" && isLocalOrigin(origin);

    if (!origin || isAllowedConfiguredOrigin || isAllowedDevelopmentOrigin) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  }
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(port, () => console.log(`Server running on port ${port}`));
  } catch {
    console.error("Server startup aborted because MongoDB is unavailable.");
    process.exitCode = 1;
  }
};

startServer();

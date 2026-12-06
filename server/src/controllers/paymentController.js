const axios = require("axios");

const paystack = axios.create({
  baseURL: "https://api.paystack.co",
  headers: {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY || ""}`,
    "Content-Type": "application/json"
  }
});

const getCallbackUrl = () => {
  const clientUrl = (process.env.CLIENT_URL || "").trim();
  return `${clientUrl || "http://localhost:5173"}/payment-success`;
};

const getCurrency = () => (process.env.PAYMENT_CURRENCY || "USD").trim().toUpperCase();

const ensurePaystackConfig = res => {
  if (!process.env.PAYSTACK_SECRET_KEY) {
    res.status(500);
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }
};

exports.initializePayment = async (req, res) => {
  ensurePaystackConfig(res);

  const { email, amount, items = [], customerDetails, shippingAddress, shippingPrice = 0 } = req.body;

  if (!email || !String(email).trim()) {
    res.status(400);
    throw new Error("Payment email is required.");
  }

  const normalizedAmount = Number(amount);

  if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
    res.status(400);
    throw new Error("Payment amount must be greater than zero.");
  }

  const reference = `wonderstore_${Date.now()}`;
  const currency = getCurrency();

  try {
    const { data } = await paystack.post("/transaction/initialize", {
      email: String(email).trim(),
      amount: Math.round(normalizedAmount * 100),
      currency,
      callback_url: getCallbackUrl(),
      reference,
      metadata: {
        source: "wonderstore-web",
        items,
        customerDetails,
        shippingAddress,
        shippingPrice
      }
    });

    res.status(200).json({ data: data.data });
  } catch (error) {
    res.status(error?.response?.status || 500);
    throw new Error(
      error?.response?.data?.message || "Unable to initialize payment right now."
    );
  }
};

exports.verifyPayment = async (req, res) => {
  ensurePaystackConfig(res);

  const reference = String(req.query.reference || "").trim();

  if (!reference) {
    res.status(400);
    throw new Error("Payment reference is required.");
  }

  try {
    const { data } = await paystack.get(`/transaction/verify/${encodeURIComponent(reference)}`);
    res.status(200).json({ data: data.data });
  } catch (error) {
    res.status(error?.response?.status || 500);
    throw new Error(
      error?.response?.data?.message || "Unable to verify payment right now."
    );
  }
};

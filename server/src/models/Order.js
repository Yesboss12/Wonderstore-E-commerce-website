const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  orderItems: Array,
  totalPrice: Number,
  customerDetails: {
    fullName: String,
    email: String,
    phone: String
  },
  shippingAddress: {
    addressLine: String,
    city: String,
    state: String,
    country: String,
    notes: String
  },
  shippingPrice: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ["processing", "shipped", "delivered", "cancelled"],
    default: "processing"
  },
  isPaid: { type: Boolean, default: false },
  paymentRef: String
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);

const Order = require("../models/Order");

const allowedStatuses = ["processing", "shipped", "delivered", "cancelled"];

exports.createOrder = async (req, res) => {
  const { items, totalPrice, customerDetails, shippingAddress, paymentRef, shippingPrice } = req.body;

  const order = await Order.create({
    user: req.user,
    orderItems: items,
    totalPrice,
    customerDetails,
    shippingAddress,
    shippingPrice,
    paymentRef,
    isPaid: Boolean(paymentRef),
    status: "processing"
  });

  res.json(order);
};

exports.getUserOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user }).sort({ createdAt: -1 });
  res.json(orders);
};

exports.getAllOrders = async (_req, res) => {
  const orders = await Order.find()
    .populate("user", "name username email isAdmin")
    .sort({ createdAt: -1 });

  res.json(orders);
};

exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: `Status must be one of: ${allowedStatuses.join(", ")}.`
    });
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.status = status;
  const updatedOrder = await order.save();

  res.json(updatedOrder);
};

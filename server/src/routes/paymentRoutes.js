const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  initializePayment,
  verifyPayment
} = require("../controllers/paymentController");

const router = express.Router();

router.post("/", protect, initializePayment);
router.get("/verify", protect, verifyPayment);

module.exports = router;

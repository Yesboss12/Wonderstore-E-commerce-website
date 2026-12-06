const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    trim: true,
    default: "General"
  },
  price: Number,
  description: String,
  image: String,
  countInStock: Number
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);

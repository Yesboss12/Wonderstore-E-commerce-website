const Product = require("../models/Product");
const cloudinary = require("../../config/cloudinary");

const parseStockCount = (value, fallback = 0) => {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.max(0, Math.trunc(parsed));
};

const uploadProductImage = async file => {
  const base64Image = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
  const uploadResult = await cloudinary.uploader.upload(base64Image, {
    folder: "products"
  });

  return uploadResult.secure_url;
};

exports.getProducts = async (req, res) => {
  const products = await Product.find();
  res.json(products);
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(404).json({ message: "Product not found" });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, category, price, description, countInStock } = req.body;
    let image = req.body.image || "";

    if (req.file) {
      image = await uploadProductImage(req.file);
    }

    const product = new Product({
      name,
      category: category?.trim() || "General",
      price: Number(price),
      description,
      image,
      countInStock: parseStockCount(countInStock)
    });

    const saved = await product.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let image = product.image || "";

    if (req.file) {
      image = await uploadProductImage(req.file);
    } else if (req.body.image) {
      image = req.body.image;
    }

    product.name = req.body.name?.trim() || product.name;
    product.category = req.body.category?.trim() || product.category || "General";
    product.description = req.body.description?.trim() ?? product.description;
    product.price = req.body.price !== undefined ? Number(req.body.price) : product.price;
    product.countInStock = req.body.countInStock !== undefined
      ? parseStockCount(req.body.countInStock, product.countInStock)
      : product.countInStock;
    product.image = image;

    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.deleteOne();
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

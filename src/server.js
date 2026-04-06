const express = require("express");
const mongoose = require("mongoose");
const redis = require("redis");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Redis client
const redisClient = redis.createClient({
  host: process.env.REDIS_HOST || "localhost",
  port: process.env.REDIS_PORT || 6379
});

redisClient.on("error", (err) => console.log("Redis error:", err));
redisClient.connect();

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/ecommerce", {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("✅ MongoDB connected")).catch(err => console.log("❌", err));

// Product Schema
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  stock: Number,
  image: String,
  createdAt: { type: Date, default: Date.now }
});

const Product = mongoose.model("Product", productSchema);

// Order Schema
const orderSchema = new mongoose.Schema({
  userId: String,
  products: [{
    productId: String,
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: { type: String, default: "pending" },
  paymentId: String,
  createdAt: { type: Date, default: Date.now }
});

const Order = mongoose.model("Order", orderSchema);

// Get products with Redis caching
app.get("/api/products", async (req, res) => {
  try {
    const cacheKey = "products:all";
    
    // Check cache
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const products = await Product.find().limit(50);
    
    // Cache for 1 hour
    await redisClient.setEx(cacheKey, 3600, JSON.stringify(products));
    
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get product by ID
app.get("/api/products/:id", async (req, res) => {
  try {
    const cacheKey = `product:${req.params.id}`;
    
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    await redisClient.setEx(cacheKey, 3600, JSON.stringify(product));
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create product (admin)
app.post("/api/products", async (req, res) => {
  try {
    const { name, price, description, stock, image } = req.body;
    
    const product = new Product({ name, price, description, stock, image });
    await product.save();

    // Invalidate cache
    await redisClient.del("products:all");
    
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create order
app.post("/api/orders", async (req, res) => {
  try {
    const { userId, products, totalAmount } = req.body;

    const order = new Order({
      userId,
      products,
      totalAmount,
      status: "pending"
    });

    await order.save();

    // Cache order
    await redisClient.setEx(`order:${order._id}`, 86400, JSON.stringify(order));

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user orders
app.get("/api/orders/:userId", async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ E-commerce API running on http://localhost:${PORT}`);
});

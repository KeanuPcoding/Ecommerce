// ================================
// Keanu's Store Backend (with Stripe Payments)
// ================================

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const Stripe = require("stripe");

const app = express();
const PORT = 4000;

// 🧾 Your Stripe Secret Key (replace with your own sk_test_ key)
const stripe = new Stripe("sk_test_yourKeyHere");

// Middleware
app.use(cors());
app.use(express.json());

// ✅ Serve images from backend/public/images
app.use("/images", express.static(path.join(__dirname, "public/images")));

// ✅ Route: Get products
app.get("/api/products", (req, res) => {
  const filePath = path.join(__dirname, "products.json");
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    const products = JSON.parse(data);
    const productsWithPaths = products.map(p => ({
      ...p,
      image: `http://localhost:4000/images/${p.image}`,
    }));
    res.json(productsWithPaths);
  } catch (err) {
    console.error("Error reading products.json:", err);
    res.status(500).json({ message: "Failed to load products" });
  }
});

// ✅ Route: Save checkout orders
app.post("/api/cart", (req, res) => {
  const order = req.body;
  const ordersFile = path.join(__dirname, "orders.json");
  try {
    let existingOrders = [];
    if (fs.existsSync(ordersFile)) {
      const fileData = fs.readFileSync(ordersFile, "utf-8");
      existingOrders = fileData ? JSON.parse(fileData) : [];
    }
    const newOrder = { ...order, date: new Date().toISOString() };
    existingOrders.push(newOrder);
    fs.writeFileSync(ordersFile, JSON.stringify(existingOrders, null, 2));
    console.log("🛒 New order saved:", newOrder);
    res.json({ message: "✅ Order received and saved successfully!" });
  } catch (err) {
    console.error("Error saving order:", err);
    res.status(500).json({ message: "❌ Failed to save order" });
  }
});

// ✅ Stripe Payment Route
app.post("/api/create-payment", async (req, res) => {
  try {
    const { amount } = req.body; // amount in cents
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "zar",
      payment_method_types: ["card"],
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("Stripe payment error:", error);
    res.status(500).json({ message: "Payment failed" });
  }
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});

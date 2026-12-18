const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const { seedDatabase } = require("./config/seed");

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const orderRoutes = require("./routes/orderRoutes");
const contactRoutes = require("./routes/contactRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const allowedOrigins = (
  process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (process.env.NODE_ENV !== "production" && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));

app.get("/", async (req, res) => {
  try {
    const dbStatus = await db.checkHealth();
    return res.json({
      status: "ok",
      message: "LUXE JEWELS backend is running",
      service: "LUXE JEWELS API",
      database: "connected",
      driver: dbStatus.driver,
      endpoints: {
        health: "/api/health",
        categories: "/api/categories",
        products: "/api/products",
        auth: "/api/auth",
        cart: "/api/cart",
        wishlist: "/api/wishlist",
        orders: "/api/orders",
        contact: "/api/contact",
        newsletter: "/api/newsletter",
        admin: "/api/admin",
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      status: "error",
      message: "LUXE JEWELS backend is running, but database connection failed",
      service: "LUXE JEWELS API",
      database: "disconnected",
      error: err.message,
    });
  }
});

app.get("/api/health", async (req, res) => {
  try {
    const dbStatus = await db.checkHealth();
    return res.json({
      status: "ok",
      service: "LUXE JEWELS API",
      database: "connected",
      driver: dbStatus.driver,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      status: "error",
      service: "LUXE JEWELS API",
      database: "disconnected",
      error: err.message,
    });
  }
});

app.get("/api/hello", (req, res) => {
  res.json({ message: "Welcome to LUXE JEWELS API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api", contactRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, _next) => {
  console.error("Unhandled API Error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

async function startServer() {
  try {
    const dbInfo = await db.initDatabase();
    await seedDatabase();
    console.log(
      `Database initialized (${dbInfo.driver}${dbInfo.dbPath ? `: ${dbInfo.dbPath}` : ""})`
    );
    app.listen(PORT, () => {
      console.log(`LUXE JEWELS backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start LUXE JEWELS backend:", err);
    process.exit(1);
  }
}

startServer();

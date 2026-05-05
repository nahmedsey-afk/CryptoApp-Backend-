const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const { connectDB } = require("./config/db");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:3000",
      process.env.FRONTEND_URL,
    ].filter(Boolean),
    credentials: true,
  })
);

// Routes
app.use("/api", require("./routes/authRoutes"));
app.use("/api/crypto", require("./routes/cryptoRoutes"));

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Coinbase Clone API is running",
    endpoints: {
      register: "POST /api/register",
      login: "POST /api/login",
      profile: "GET /api/profile (protected)",
      logout: "POST /api/logout",
      allCryptos: "GET /api/crypto",
      topGainers: "GET /api/crypto/gainers",
      newListings: "GET /api/crypto/new",
      addCrypto: "POST /api/crypto",
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res
    .status(500)
    .json({ success: false, message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  logoutUser,
} = require("../controllers/authController");
const { protect } = require("../middleware/auth");

// POST /api/register - Register a new user
router.post("/register", registerUser);

// POST /api/login - Login user
router.post("/login", loginUser);

// GET /api/profile - Get user profile (protected)
router.get("/profile", protect, getUserProfile);

// POST /api/logout - Logout user
router.post("/logout", logoutUser);

module.exports = router;

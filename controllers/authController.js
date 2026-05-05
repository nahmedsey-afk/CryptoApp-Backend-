const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { getIsConnected } = require("../config/db");
const bcrypt = require("bcryptjs");

// Mock database for when MongoDB is disconnected
let mockUsers = [];

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Cookie options
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// @desc    Register a new user
// @route   POST /api/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // MOCK MODE if not connected
    if (!getIsConnected()) {
      const exists = mockUsers.find((u) => u.email === email);
      if (exists) return res.status(400).json({ success: false, message: "User exists" });

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const newUser = { _id: Date.now().toString(), name, email, password: hashedPassword, createdAt: new Date() };
      mockUsers.push(newUser);

      const token = generateToken(newUser._id);
      res.cookie("token", token, cookieOptions);
      return res.status(201).json({ success: true, message: "Mock registration successful", data: { ...newUser, token } });
    }

    // REAL MONGODB MODE
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);
    res.cookie("token", token, cookieOptions);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: { _id: user._id, name: user.name, email: user.email, token },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Registration error: " + error.message });
  }
};

// @desc    Login user
// @route   POST /api/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Provide email and password" });
    }

    // MOCK MODE if not connected
    if (!getIsConnected()) {
      const user = mockUsers.find((u) => u.email === email);
      if (!user) return res.status(401).json({ success: false, message: "Invalid credentials" });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ success: false, message: "Invalid credentials" });

      const token = generateToken(user._id);
      res.cookie("token", token, cookieOptions);
      return res.status(200).json({ success: true, message: "Mock login successful", data: { ...user, token } });
    }

    // REAL MONGODB MODE
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(user._id);
    res.cookie("token", token, cookieOptions);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: { _id: user._id, name: user.name, email: user.email, token },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Login error" });
  }
};

// @desc    Get user profile
// @route   GET /api/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!getIsConnected()) {
      const user = mockUsers.find((u) => u._id === userId);
      if (!user) return res.status(404).json({ success: false, message: "User not found" });
      return res.status(200).json({ success: true, data: user });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Profile error" });
  }
};

// @desc    Logout user
// @route   POST /api/logout
const logoutUser = async (req, res) => {
  res.cookie("token", "", { httpOnly: true, expires: new Date(0) });
  res.status(200).json({ success: true, message: "Logged out" });
};

module.exports = { registerUser, loginUser, getUserProfile, logoutUser };

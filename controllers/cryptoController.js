const Crypto = require("../models/Crypto");

// @desc    Get all tradable cryptocurrencies
// @route   GET /api/crypto
// @access  Public
const getAllCryptos = async (req, res) => {
  try {
    const cryptos = await Crypto.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cryptos.length,
      data: cryptos,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error fetching cryptocurrencies" });
  }
};

// @desc    Get top gainers (highest 24h change, sorted descending)
// @route   GET /api/crypto/gainers
// @access  Public
const getTopGainers = async (req, res) => {
  try {
    const gainers = await Crypto.find({ change24h: { $gt: 0 } })
      .sort({ change24h: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      count: gainers.length,
      data: gainers,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error fetching top gainers" });
  }
};

// @desc    Get new listings (most recently added, sorted newest first)
// @route   GET /api/crypto/new
// @access  Public
const getNewListings = async (req, res) => {
  try {
    const newListings = await Crypto.find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      count: newListings.length,
      data: newListings,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error fetching new listings" });
  }
};

// @desc    Add a new cryptocurrency
// @route   POST /api/crypto
// @access  Public
const addCrypto = async (req, res) => {
  try {
    const { name, symbol, price, image, change24h } = req.body;

    // Validate required fields
    if (!name || !symbol || price === undefined || change24h === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields (name, symbol, price, change24h)",
      });
    }

    // Check if crypto with same symbol already exists
    const existingCrypto = await Crypto.findOne({ symbol: symbol.toUpperCase() });
    if (existingCrypto) {
      return res.status(400).json({
        success: false,
        message: `Cryptocurrency with symbol ${symbol.toUpperCase()} already exists`,
      });
    }

    // Create cryptocurrency
    const crypto = await Crypto.create({
      name,
      symbol,
      price,
      image: image || "",
      change24h,
    });

    res.status(201).json({
      success: true,
      message: "Cryptocurrency added successfully",
      data: crypto,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res
        .status(400)
        .json({ success: false, message: messages.join(", ") });
    }
    res
      .status(500)
      .json({ success: false, message: "Server error adding cryptocurrency" });
  }
};

module.exports = { getAllCryptos, getTopGainers, getNewListings, addCrypto };

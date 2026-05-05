const express = require("express");
const router = express.Router();
const {
  getAllCryptos,
  getTopGainers,
  getNewListings,
  addCrypto,
} = require("../controllers/cryptoController");

// GET /api/crypto/gainers - Top gainers (must be before /:id routes)
router.get("/gainers", getTopGainers);

// GET /api/crypto/new - New listings (must be before /:id routes)
router.get("/new", getNewListings);

// GET /api/crypto - All tradable cryptocurrencies
router.get("/", getAllCryptos);

// POST /api/crypto - Add new cryptocurrency
router.post("/", addCrypto);

module.exports = router;

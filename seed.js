const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Crypto = require("./models/Crypto");

dotenv.config();

const seedData = [
  {
    name: "Bitcoin",
    symbol: "BTC",
    price: 68393.53,
    image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png",
    change24h: 2.57,
  },
  {
    name: "Ethereum",
    symbol: "ETH",
    price: 2013.35,
    image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png",
    change24h: 4.53,
  },
  {
    name: "Tether",
    symbol: "USDT",
    price: 1.0,
    image: "https://assets.coingecko.com/coins/images/325/large/Tether.png",
    change24h: 0.01,
  },
  {
    name: "Solana",
    symbol: "SOL",
    price: 148.55,
    image: "https://assets.coingecko.com/coins/images/4128/large/solana.png",
    change24h: 8.21,
  },
  {
    name: "BNB",
    symbol: "BNB",
    price: 562.75,
    image: "https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png",
    change24h: 3.55,
  },
  {
    name: "XRP",
    symbol: "XRP",
    price: 1.22,
    image: "https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png",
    change24h: 3.85,
  },
  {
    name: "Dogecoin",
    symbol: "DOGE",
    price: 0.16,
    image: "https://assets.coingecko.com/coins/images/5/large/dogecoin.png",
    change24h: -1.5,
  },
  {
    name: "Cardano",
    symbol: "ADA",
    price: 0.512,
    image: "https://assets.coingecko.com/coins/images/975/large/cardano.png",
    change24h: 3.21,
  },
  {
    name: "Polkadot",
    symbol: "DOT",
    price: 7.34,
    image: "https://assets.coingecko.com/coins/images/12171/large/polkadot.png",
    change24h: 0.98,
  },
  {
    name: "Chainlink",
    symbol: "LINK",
    price: 14.92,
    image: "https://assets.coingecko.com/coins/images/877/large/chainlink-new-logo.png",
    change24h: 4.56,
  },
  {
    name: "Litecoin",
    symbol: "LTC",
    price: 72.18,
    image: "https://assets.coingecko.com/coins/images/2/large/litecoin.png",
    change24h: -2.1,
  },
  {
    name: "Avalanche",
    symbol: "AVAX",
    price: 35.42,
    image: "https://assets.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png",
    change24h: 5.12,
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding...");

    await Crypto.deleteMany({});
    console.log("Cleared existing crypto data.");

    const created = await Crypto.insertMany(seedData);
    console.log(`Seeded ${created.length} cryptocurrencies successfully!`);

    await mongoose.connection.close();
    console.log("Database connection closed.");
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error.message);
    process.exit(1);
  }
};

seedDB();

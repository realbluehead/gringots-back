import { Router } from "express";
import {
  getAllTickers,
  getTickerBySymbol,
  createTicker,
  updateTicker,
  getStockPrices,
  addStockPrice,
  getDividends,
  addDividend,
  getStockSplits,
  addStockSplit,
  updateStockData,
  getPrices,
} from "../controllers/stockController";

const router = Router();

// ========== TICKERS ==========
router.get("/tickers", getAllTickers);
router.get("/tickers/:symbol", getTickerBySymbol);
router.post("/tickers", createTicker);
router.put("/tickers/:symbol", updateTicker);

// ========== STOCK PRICES ==========
router.get("/tickers/:symbol/prices", getStockPrices);
router.post("/tickers/:symbol/prices", addStockPrice);

// ========== DIVIDENDS ==========
router.get("/tickers/:symbol/dividends", getDividends);
router.post("/tickers/:symbol/dividends", addDividend);

// ========== STOCK SPLITS ==========
router.get("/tickers/:symbol/splits", getStockSplits);
router.post("/tickers/:symbol/splits", addStockSplit);

// ========== UPDATE FROM YAHOO FINANCE ==========
router.post("/:symbol/update", updateStockData);

// ========== GET PRICES FOR MULTIPLE TICKERS ==========
router.post("/get_prices", getPrices);

export default router;

import { Request, Response } from "express";
import pool from "../config/database";
import { Ticker, StockPrice, Dividend, StockSplit } from "../models/Ticker";
import YahooFinanceClass from "yahoo-finance2";

const yahooFinance = new YahooFinanceClass();

// Caché per al tipus de canvi USD/EUR
let usdToEurRate: number | null = null;
let lastRateFetch: number = 0;
const CACHE_DURATION = 1000 * 60 * 60; // 1 hora

// Funció helper per obtenir el tipus de canvi USD/EUR
async function getUsdToEurRate(): Promise<number> {
  const now = Date.now();

  // Retornar de caché si encara és vàlid
  if (usdToEurRate && now - lastRateFetch < CACHE_DURATION) {
    return usdToEurRate;
  }

  try {
    // Obtenir tipus de canvi d'EUR/USD de Yahoo Finance
    const quote = await yahooFinance.quote("EURUSD=X");
    if (quote && quote.regularMarketPrice) {
      usdToEurRate = 1 / quote.regularMarketPrice; // USD a EUR
      lastRateFetch = now;
      console.log(
        `💱 Tipus de canvi actualitzat: 1 USD = ${usdToEurRate.toFixed(4)} EUR`,
      );
      return usdToEurRate;
    }
  } catch (error) {
    console.error("Error obtenint tipus de canvi:", error);
  }

  // Fallback: tipus de canvi aproximat si falla
  return 0.92;
}

// Funció helper per convertir preus de USD a EUR si cal
async function convertToEurIfNeeded(
  price: number,
  currency: string,
): Promise<{ price: number; currency: string }> {
  if (currency === "USD") {
    const rate = await getUsdToEurRate();
    return {
      price: price * rate,
      currency: "EUR",
    };
  }
  return { price, currency };
}

// ========== TICKERS ==========

// Obtenir tots els tickers
export const getAllTickers = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      "SELECT * FROM tickers ORDER BY symbol ASC",
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error obtenint tickers:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// Obtenir un ticker per símbol
export const getTickerBySymbol = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const result = await pool.query("SELECT * FROM tickers WHERE symbol = $1", [
      String(symbol).toUpperCase(),
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Ticker no trobat" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error obtenint ticker:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// Crear un nou ticker
export const createTicker = async (req: Request, res: Response) => {
  try {
    const {
      symbol,
      name,
      sector,
      industry,
      currency,
      exchange,
      country,
      market_cap,
      description,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO tickers (symbol, name, sector, industry, currency, exchange, country, market_cap, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        String(symbol).toUpperCase(),
        name,
        sector,
        industry,
        currency,
        exchange,
        country,
        market_cap,
        description,
      ],
    );

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "El símbol ja existeix" });
    }
    console.error("Error creant ticker:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// Actualitzar un ticker
export const updateTicker = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const {
      name,
      sector,
      industry,
      currency,
      exchange,
      country,
      market_cap,
      description,
    } = req.body;

    const result = await pool.query(
      `UPDATE tickers 
       SET name = COALESCE($1, name),
           sector = COALESCE($2, sector),
           industry = COALESCE($3, industry),
           currency = COALESCE($4, currency),
           exchange = COALESCE($5, exchange),
           country = COALESCE($6, country),
           market_cap = COALESCE($7, market_cap),
           description = COALESCE($8, description),
           updated_at = CURRENT_TIMESTAMP
       WHERE symbol = $9
       RETURNING *`,
      [
        name,
        sector,
        industry,
        currency,
        exchange,
        country,
        market_cap,
        description,
        String(symbol).toUpperCase(),
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Ticker no trobat" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error actualitzant ticker:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// ========== STOCK PRICES ==========

// Obtenir preus històrics d'un ticker
export const getStockPrices = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const { start_date, end_date, limit = 100 } = req.query;

    // Obtenir ticker_id
    const tickerResult = await pool.query(
      "SELECT id FROM tickers WHERE symbol = $1",
      [String(symbol).toUpperCase()],
    );

    if (tickerResult.rows.length === 0) {
      return res.status(404).json({ error: "Ticker no trobat" });
    }

    const tickerId = tickerResult.rows[0].id;

    // Construir query amb filtres opcionals
    let query = "SELECT * FROM stock_prices WHERE ticker_id = $1";
    const params: any[] = [tickerId];
    let paramCount = 1;

    if (start_date) {
      paramCount++;
      query += ` AND date >= $${paramCount}`;
      params.push(start_date);
    }

    if (end_date) {
      paramCount++;
      query += ` AND date <= $${paramCount}`;
      params.push(end_date);
    }

    query += ` ORDER BY date DESC LIMIT $${paramCount + 1}`;
    params.push(limit);

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error("Error obtenint preus:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// Afegir preu històric
export const addStockPrice = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const { date, open, high, low, close, adj_close, volume } = req.body;

    // Obtenir ticker_id
    const tickerResult = await pool.query(
      "SELECT id FROM tickers WHERE symbol = $1",
      [String(symbol).toUpperCase()],
    );

    if (tickerResult.rows.length === 0) {
      return res.status(404).json({ error: "Ticker no trobat" });
    }

    const tickerId = tickerResult.rows[0].id;

    const result = await pool.query(
      `INSERT INTO stock_prices (ticker_id, date, open, high, low, close, adj_close, volume)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [tickerId, date, open, high, low, close, adj_close, volume],
    );

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === "23505") {
      return res
        .status(409)
        .json({ error: "Ja existeix un preu per aquesta data" });
    }
    console.error("Error afegint preu:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// ========== DIVIDENDS ==========

// Obtenir dividends d'un ticker
export const getDividends = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;

    // Obtenir ticker_id
    const tickerResult = await pool.query(
      "SELECT id FROM tickers WHERE symbol = $1",
      [String(symbol).toUpperCase()],
    );

    if (tickerResult.rows.length === 0) {
      return res.status(404).json({ error: "Ticker no trobat" });
    }

    const tickerId = tickerResult.rows[0].id;

    const result = await pool.query(
      "SELECT * FROM dividends WHERE ticker_id = $1 ORDER BY date DESC",
      [tickerId],
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Error obtenint dividends:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// Afegir dividend
export const addDividend = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const { date, amount } = req.body;

    // Obtenir ticker_id
    const tickerResult = await pool.query(
      "SELECT id FROM tickers WHERE symbol = $1",
      [String(symbol).toUpperCase()],
    );

    if (tickerResult.rows.length === 0) {
      return res.status(404).json({ error: "Ticker no trobat" });
    }

    const tickerId = tickerResult.rows[0].id;

    const result = await pool.query(
      `INSERT INTO dividends (ticker_id, date, amount)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [tickerId, date, amount],
    );

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === "23505") {
      return res
        .status(409)
        .json({ error: "Ja existeix un dividend per aquesta data" });
    }
    console.error("Error afegint dividend:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// ========== STOCK SPLITS ==========

// Obtenir splits d'un ticker
export const getStockSplits = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;

    // Obtenir ticker_id
    const tickerResult = await pool.query(
      "SELECT id FROM tickers WHERE symbol = $1",
      [String(symbol).toUpperCase()],
    );

    if (tickerResult.rows.length === 0) {
      return res.status(404).json({ error: "Ticker no trobat" });
    }

    const tickerId = tickerResult.rows[0].id;

    const result = await pool.query(
      "SELECT * FROM stock_splits WHERE ticker_id = $1 ORDER BY date DESC",
      [tickerId],
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Error obtenint splits:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// Afegir stock split
export const addStockSplit = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const { date, numerator, denominator, split_ratio } = req.body;

    // Obtenir ticker_id
    const tickerResult = await pool.query(
      "SELECT id FROM tickers WHERE symbol = $1",
      [String(symbol).toUpperCase()],
    );

    if (tickerResult.rows.length === 0) {
      return res.status(404).json({ error: "Ticker no trobat" });
    }

    const tickerId = tickerResult.rows[0].id;

    const result = await pool.query(
      `INSERT INTO stock_splits (ticker_id, date, numerator, denominator, split_ratio)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [tickerId, date, numerator, denominator, split_ratio],
    );

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === "23505") {
      return res
        .status(409)
        .json({ error: "Ja existeix un split per aquesta data" });
    }
    console.error("Error afegint split:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
};

// ========== UPDATE FROM YAHOO FINANCE ==========

// Actualitzar dades d'un ticker des de Yahoo Finance
export const updateStockData = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const upperSymbol = String(symbol).toUpperCase();

    console.log(`📡 Obtenint dades de Yahoo Finance per ${upperSymbol}...`);

    // Obtenir dades de Yahoo Finance
    const quote: any = await yahooFinance.quote(upperSymbol);

    if (!quote) {
      return res.status(404).json({
        error: "No s'han trobat dades per aquest símbol a Yahoo Finance",
      });
    }

    // Verificar si el ticker existeix a la base de dades
    let tickerResult = await pool.query(
      "SELECT id FROM tickers WHERE symbol = $1",
      [upperSymbol],
    );

    let tickerId: number;

    // Convertir currency a EUR si és USD
    let finalCurrency = quote.currency || "USD";
    if (finalCurrency === "USD") {
      finalCurrency = "EUR";
    }

    if (tickerResult.rows.length === 0) {
      // Crear nou ticker
      console.log(`➕ Creant nou ticker: ${upperSymbol}`);

      const insertResult = await pool.query(
        `INSERT INTO tickers (symbol, name, sector, industry, currency, exchange, country, market_cap)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id`,
        [
          upperSymbol,
          quote.longName || quote.shortName || upperSymbol,
          quote.sector || null,
          quote.industry || null,
          finalCurrency,
          quote.exchange || null,
          quote.country || null,
          quote.marketCap || null,
        ],
      );
      tickerId = insertResult.rows[0].id;
    } else {
      // Actualitzar ticker existent
      tickerId = tickerResult.rows[0].id;
      console.log(`🔄 Actualitzant ticker existent: ${upperSymbol}`);

      await pool.query(
        `UPDATE tickers 
         SET name = COALESCE($1, name),
             sector = COALESCE($2, sector),
             industry = COALESCE($3, industry),
             currency = $4,
             exchange = COALESCE($5, exchange),
             country = COALESCE($6, country),
             market_cap = COALESCE($7, market_cap),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $8`,
        [
          quote.longName || quote.shortName,
          quote.sector,
          quote.industry,
          finalCurrency,
          quote.exchange,
          quote.country,
          quote.marketCap,
          tickerId,
        ],
      );
    }

    // Guardar preu del dia actual (si hi ha dades de preu)
    const today = new Date().toISOString().split("T")[0];

    if (
      quote.regularMarketPrice &&
      quote.regularMarketDayHigh &&
      quote.regularMarketDayLow
    ) {
      let open =
        quote.regularMarketOpen ||
        quote.regularMarketPreviousClose ||
        quote.regularMarketPrice;
      let high = quote.regularMarketDayHigh;
      let low = quote.regularMarketDayLow;
      let close = quote.regularMarketPrice;
      const volume = quote.regularMarketVolume || 0;

      // Convertir a EUR si és USD
      if ((quote.currency || "USD") === "USD") {
        const rate = await getUsdToEurRate();
        open = open * rate;
        high = high * rate;
        low = low * rate;
        close = close * rate;
        console.log(
          `💱 Convertit ${upperSymbol} de USD a EUR (rate: ${rate.toFixed(4)})`,
        );
      }

      // Intentar inserir o actualitzar el preu d'avui
      const priceResult = await pool.query(
        `INSERT INTO stock_prices (ticker_id, date, open, high, low, close, adj_close, volume)
         VALUES ($1, $2, $3, $4, $5, $6, $6, $7)
         ON CONFLICT (ticker_id, date) 
         DO UPDATE SET 
           open = EXCLUDED.open,
           high = EXCLUDED.high,
           low = EXCLUDED.low,
           close = EXCLUDED.close,
           adj_close = EXCLUDED.adj_close,
           volume = EXCLUDED.volume
         RETURNING *`,
        [tickerId, today, open, high, low, close, volume],
      );

      console.log(
        `💰 Preu actualitzat: ${upperSymbol} - Close: ${close.toFixed(2)} ${finalCurrency}`,
      );

      res.json({
        success: true,
        message: `Dades actualitzades correctament per ${upperSymbol}`,
        ticker: {
          id: tickerId,
          symbol: upperSymbol,
          name: quote.longName || quote.shortName,
          currency: finalCurrency,
        },
        price: priceResult.rows[0],
        quote: {
          marketPrice: close,
          dayHigh: high,
          dayLow: low,
          volume: quote.regularMarketVolume,
          marketCap: quote.marketCap,
        },
      });
    } else {
      // No hi ha dades de preu disponibles
      res.json({
        success: true,
        message: `Ticker actualitzat però sense dades de preu per ${upperSymbol}`,
        ticker: {
          id: tickerId,
          symbol: upperSymbol,
          name: quote.longName || quote.shortName,
        },
        quote,
      });
    }
  } catch (error: any) {
    console.error("Error actualitzant dades de Yahoo Finance:", error);

    if (error.message && error.message.includes("Invalid cookie")) {
      return res.status(400).json({
        error: "Símbol invàlid o no disponible a Yahoo Finance",
      });
    }

    res.status(500).json({
      error: "Error obtenint dades de Yahoo Finance",
      details: error.message,
    });
  }
};

// ========== GET PRICES ==========
// Obtenir els últims preus per a múltiples tickers
export const getPrices = async (req: Request, res: Response) => {
  try {
    console.log("🔍 getPrices cridat");
    const { symbols } = req.body;
    console.log("📋 Símols rebuts:", symbols);

    if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
      return res.status(400).json({
        error: "Cal proporcionar un array de símbols no buit",
      });
    }

    const results = [];

    const today = new Date().toISOString().split("T")[0];
    console.log("📅 Data d'avui:", today);

    for (const symbol of symbols) {
      try {
        const upperSymbol = String(symbol).toUpperCase();

        // Buscar ticker i últim preu a la BD
        const tickerResult = await pool.query(
          `SELECT t.id, t.symbol, t.name, t.currency, 
                  sp.date, sp.close, sp.open, sp.high, sp.low, sp.volume
           FROM tickers t
           LEFT JOIN stock_prices sp ON t.id = sp.ticker_id
           WHERE t.symbol = $1
           ORDER BY sp.date DESC
           LIMIT 1`,
          [upperSymbol],
        );

        let tickerId: number;
        let latestPrice: any;

        // Comprovar si no té dades o si les dades no són d'avui
        const hasNoData =
          tickerResult.rows.length === 0 || !tickerResult.rows[0].date;

        let isOutdated = false;
        if (tickerResult.rows.length > 0 && tickerResult.rows[0].date) {
          const dbDate = new Date(tickerResult.rows[0].date)
            .toISOString()
            .split("T")[0];
          isOutdated = dbDate !== today;
          console.log(
            `${upperSymbol}: DB date=${dbDate}, today=${today}, outdated=${isOutdated}`,
          );
        }

        // Si no existeix el ticker, no té preus, o els preus no són d'avui, consultar Yahoo Finance
        if (hasNoData || isOutdated) {
          console.log(`📡 Consultant Yahoo Finance per ${upperSymbol}...`);

          const quote = await yahooFinance.quote(upperSymbol);

          // Validar que quote existeix
          if (!quote) {
            results.push({
              symbol: upperSymbol,
              error: "Símbol no trobat a Yahoo Finance",
            });
            continue;
          }

          // Convertir currency a EUR si és USD
          let finalCurrency = quote.currency || "USD";
          if (finalCurrency === "USD") {
            finalCurrency = "EUR";
          }

          // Crear o obtenir ticker
          if (tickerResult.rows.length === 0) {
            const insertResult = await pool.query(
              `INSERT INTO tickers (symbol, name, sector, industry, currency, exchange, country, market_cap)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
               RETURNING id`,
              [
                upperSymbol,
                quote.longName || quote.shortName || upperSymbol,
                quote.sector || null,
                quote.industry || null,
                finalCurrency,
                quote.exchange || null,
                quote.country || null,
                quote.marketCap || null,
              ],
            );
            tickerId = insertResult.rows[0].id;
          } else {
            tickerId = tickerResult.rows[0].id;
            // Actualitzar currency del ticker si cal
            if (finalCurrency === "EUR") {
              await pool.query(
                "UPDATE tickers SET currency = $1 WHERE id = $2",
                [finalCurrency, tickerId],
              );
            }
          }

          // Guardar preu si existeix
          if (
            quote.regularMarketPrice &&
            quote.regularMarketDayHigh &&
            quote.regularMarketDayLow
          ) {
            let open =
              quote.regularMarketOpen ||
              quote.regularMarketPreviousClose ||
              quote.regularMarketPrice;
            let high = quote.regularMarketDayHigh;
            let low = quote.regularMarketDayLow;
            let close = quote.regularMarketPrice;
            const volume = quote.regularMarketVolume || 0;

            // Convertir a EUR si és USD
            if ((quote.currency || "USD") === "USD") {
              const rate = await getUsdToEurRate();
              open = open * rate;
              high = high * rate;
              low = low * rate;
              close = close * rate;
              console.log(
                `💱 Convertit ${upperSymbol} de USD a EUR (rate: ${rate.toFixed(4)})`,
              );
            }

            const priceResult = await pool.query(
              `INSERT INTO stock_prices (ticker_id, date, open, high, low, close, adj_close, volume)
               VALUES ($1, $2, $3, $4, $5, $6, $6, $7)
               ON CONFLICT (ticker_id, date) 
               DO UPDATE SET 
                 open = EXCLUDED.open,
                 high = EXCLUDED.high,
                 low = EXCLUDED.low,
                 close = EXCLUDED.close,
                 adj_close = EXCLUDED.adj_close,
                 volume = EXCLUDED.volume
               RETURNING *`,
              [tickerId, today, open, high, low, close, volume],
            );

            latestPrice = priceResult.rows[0];

            results.push({
              symbol: upperSymbol,
              name: quote.longName || quote.shortName || upperSymbol,
              currency: finalCurrency,
              date: today,
              price: close,
              open: open,
              high: high,
              low: low,
              volume: volume,
              source: "yahoo_finance",
            });
          } else {
            results.push({
              symbol: upperSymbol,
              error: "No hi ha dades de preu disponibles",
            });
          }
        } else {
          // Retornar dades de la BD
          const row = tickerResult.rows[0];
          results.push({
            symbol: upperSymbol,
            name: row.name,
            currency: row.currency,
            date: row.date,
            price: parseFloat(row.close),
            open: parseFloat(row.open),
            high: parseFloat(row.high),
            low: parseFloat(row.low),
            volume: parseInt(row.volume),
            source: "database",
          });
        }
      } catch (symbolError: any) {
        console.error(`Error processant ${symbol}:`, symbolError);
        results.push({
          symbol: String(symbol).toUpperCase(),
          error: symbolError.message || "Error processant símbol",
        });
      }
    }

    res.json({
      success: true,
      count: results.length,
      prices: results,
    });
  } catch (error: any) {
    console.error("Error obtenint preus:", error);
    res.status(500).json({
      error: "Error del servidor",
      details: error.message,
    });
  }
};

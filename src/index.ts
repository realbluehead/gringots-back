import express, { Request, Response, Application } from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/database";
import userRoutes from "./routes/userRoutes";
import stockRoutes from "./routes/stockRoutes";
import cryptoRoutes from "./routes/cryptoRoutes";

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:4200",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/stocks", stockRoutes);
app.use("/api/crypto", cryptoRoutes);

// Health check route
app.get("/health", async (req: Request, res: Response) => {
  try {
    // Test database connection
    await pool.query("SELECT NOW()");
    res.status(200).json({
      status: "OK",
      message: "Server is running",
      database: "Connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "Error",
      message: "Database connection failed",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Example route
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Benvingut a Gringots API",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      test: "/api/test",
      users: "/api/users",
      stocks: {
        tickers: "/api/stocks/tickers",
        ticker: "/api/stocks/tickers/{symbol}",
        prices: "/api/stocks/tickers/{symbol}/prices",
        dividends: "/api/stocks/tickers/{symbol}/dividends",
        splits: "/api/stocks/tickers/{symbol}/splits",
      },
      crypto: {
        assets: "/api/crypto/get?address={cardano_address}",
      },
    },
  });
});

// Example database query route
app.get("/api/test", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      "SELECT current_database(), current_user, version()",
    );
    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Servidor escoltant al port ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
});

export default app;

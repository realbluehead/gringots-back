-- Script d'inicialització de la base de dades Gringots

-- Crear taula d'exemple: usuaris
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserir dades d'exemple
INSERT INTO users (name, email) VALUES
    ('Harry Potter', 'harry@gringots.com'),
    ('Hermione Granger', 'hermione@gringots.com'),
    ('Ron Weasley', 'ron@gringots.com')
ON CONFLICT (email) DO NOTHING;

-- Crear índex per email
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ========================================
-- TAULES PER COTITZACIONS DE BORSA
-- ========================================

-- Taula per emmagatzemar informació dels tickers
CREATE TABLE IF NOT EXISTS tickers (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(200),
    sector VARCHAR(100),
    industry VARCHAR(100),
    currency VARCHAR(10),
    exchange VARCHAR(50),
    country VARCHAR(50),
    market_cap BIGINT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Taula per emmagatzemar preus històrics (OHLCV)
CREATE TABLE IF NOT EXISTS stock_prices (
    id SERIAL PRIMARY KEY,
    ticker_id INTEGER NOT NULL REFERENCES tickers(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    open DECIMAL(20, 6) NOT NULL,
    high DECIMAL(20, 6) NOT NULL,
    low DECIMAL(20, 6) NOT NULL,
    close DECIMAL(20, 6) NOT NULL,
    adj_close DECIMAL(20, 6),
    volume BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(ticker_id, date)
);

-- Taula per emmagatzemar dividends
CREATE TABLE IF NOT EXISTS dividends (
    id SERIAL PRIMARY KEY,
    ticker_id INTEGER NOT NULL REFERENCES tickers(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    amount DECIMAL(20, 6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(ticker_id, date)
);

-- Taula per emmagatzemar splits d'accions
CREATE TABLE IF NOT EXISTS stock_splits (
    id SERIAL PRIMARY KEY,
    ticker_id INTEGER NOT NULL REFERENCES tickers(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    numerator INTEGER NOT NULL,
    denominator INTEGER NOT NULL,
    split_ratio VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(ticker_id, date)
);

-- Crear índexs per millorar el rendiment de les consultes
CREATE INDEX IF NOT EXISTS idx_tickers_symbol ON tickers(symbol);
CREATE INDEX IF NOT EXISTS idx_stock_prices_ticker_date ON stock_prices(ticker_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_stock_prices_date ON stock_prices(date DESC);
CREATE INDEX IF NOT EXISTS idx_dividends_ticker_date ON dividends(ticker_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_stock_splits_ticker_date ON stock_splits(ticker_id, date DESC);

-- Inserir dades d'exemple
INSERT INTO tickers (symbol, name, sector, industry, currency, exchange, country) VALUES
    ('AAPL', 'Apple Inc.', 'Technology', 'Consumer Electronics', 'USD', 'NASDAQ', 'US'),
    ('MSFT', 'Microsoft Corporation', 'Technology', 'Software', 'USD', 'NASDAQ', 'US'),
    ('GOOGL', 'Alphabet Inc.', 'Technology', 'Internet Content & Information', 'USD', 'NASDAQ', 'US'),
    ('TSLA', 'Tesla, Inc.', 'Consumer Cyclical', 'Auto Manufacturers', 'USD', 'NASDAQ', 'US'),
    ('AMZN', 'Amazon.com, Inc.', 'Consumer Cyclical', 'Internet Retail', 'USD', 'NASDAQ', 'US')
ON CONFLICT (symbol) DO NOTHING;

-- Inserir dades d'exemple de preus (últimes dates simulades)
INSERT INTO stock_prices (ticker_id, date, open, high, low, close, adj_close, volume) VALUES
    (1, '2026-03-10', 180.50, 182.75, 179.25, 181.50, 181.50, 75000000),
    (1, '2026-03-09', 179.00, 181.00, 178.50, 180.25, 180.25, 72000000),
    (2, '2026-03-10', 415.00, 418.50, 414.00, 417.25, 417.25, 25000000),
    (2, '2026-03-09', 413.50, 416.00, 412.75, 414.50, 414.50, 24500000),
    (3, '2026-03-10', 140.25, 142.00, 139.50, 141.75, 141.75, 28000000),
    (3, '2026-03-09', 139.00, 140.75, 138.25, 140.00, 140.00, 27500000)
ON CONFLICT (ticker_id, date) DO NOTHING;

-- Mostrar les dades inserides
SELECT * FROM users;
SELECT * FROM tickers;


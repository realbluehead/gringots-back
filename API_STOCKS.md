# 📈 API de Cotitzacions - Documentació

Aquesta API permet gestionar dades de cotització de borsa basades en l'estructura de **Yahoo Finance API**.

## 🗄️ Model de Dades

El sistema utilitza 4 taules principals:

### 1. **Tickers**

Informació bàsica sobre les accions/valors negociables.

```sql
- id: INTEGER (PK)
- symbol: VARCHAR(20) UNIQUE
- name: VARCHAR(200)
- sector: VARCHAR(100)
- industry: VARCHAR(100)
- currency: VARCHAR(10)
- exchange: VARCHAR(50)
- country: VARCHAR(50)
- market_cap: BIGINT
- description: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

### 2. **Stock Prices**

Preus històrics (OHLCV - Open, High, Low, Close, Volume).

```sql
- id: INTEGER (PK)
- ticker_id: INTEGER (FK)
- date: DATE
- open: DECIMAL(20, 6)
- high: DECIMAL(20, 6)
- low: DECIMAL(20, 6)
- close: DECIMAL(20, 6)
- adj_close: DECIMAL(20, 6)
- volume: BIGINT
- created_at: TIMESTAMP
```

### 3. **Dividends**

Historial de dividends pagats.

```sql
- id: INTEGER (PK)
- ticker_id: INTEGER (FK)
- date: DATE
- amount: DECIMAL(20, 6)
- created_at: TIMESTAMP
```

### 4. **Stock Splits**

Historial de splits d'accions.

```sql
- id: INTEGER (PK)
- ticker_id: INTEGER (FK)
- date: DATE
- numerator: INTEGER
- denominator: INTEGER
- split_ratio: VARCHAR(20)
- created_at: TIMESTAMP
```

---

## 🚀 Endpoints de l'API

### **Tickers**

#### Obtenir tots els tickers

```bash
GET /api/stocks/tickers
```

**Resposta:**

```json
[
  {
    "id": 1,
    "symbol": "AAPL",
    "name": "Apple Inc.",
    "sector": "Technology",
    "industry": "Consumer Electronics",
    "currency": "USD",
    "exchange": "NASDAQ",
    "country": "US"
  }
]
```

#### Obtenir un ticker específic

```bash
GET /api/stocks/tickers/:symbol
```

**Exemple:**

```bash
curl http://localhost:3000/api/stocks/tickers/AAPL
```

#### Crear un ticker

```bash
POST /api/stocks/tickers
Content-Type: application/json

{
  "symbol": "NVDA",
  "name": "NVIDIA Corporation",
  "sector": "Technology",
  "industry": "Semiconductors",
  "currency": "USD",
  "exchange": "NASDAQ",
  "country": "US",
  "market_cap": 3000000000000
}
```

**Exemple curl:**

```bash
curl -X POST http://localhost:3000/api/stocks/tickers \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "NVDA",
    "name": "NVIDIA Corporation",
    "sector": "Technology",
    "industry": "Semiconductors",
    "currency": "USD",
    "exchange": "NASDAQ",
    "country": "US"
  }'
```

#### Actualitzar un ticker

```bash
PUT /api/stocks/tickers/:symbol
Content-Type: application/json

{
  "market_cap": 3100000000000,
  "description": "NVIDIA designs graphics processing units (GPUs)"
}
```

---

### **Preus Històrics**

#### Obtenir preus d'un ticker

```bash
GET /api/stocks/tickers/:symbol/prices
GET /api/stocks/tickers/:symbol/prices?start_date=2026-03-01&end_date=2026-03-10&limit=50
```

**Exemple:**

```bash
curl "http://localhost:3000/api/stocks/tickers/AAPL/prices?limit=10"
```

**Resposta:**

```json
[
  {
    "id": 1,
    "ticker_id": 1,
    "date": "2026-03-10",
    "open": "180.50",
    "high": "182.75",
    "low": "179.25",
    "close": "181.50",
    "adj_close": "181.50",
    "volume": 75000000
  }
]
```

#### Afegir preu històric

```bash
POST /api/stocks/tickers/:symbol/prices
Content-Type: application/json

{
  "date": "2026-03-11",
  "open": 181.50,
  "high": 183.00,
  "low": 180.75,
  "close": 182.25,
  "adj_close": 182.25,
  "volume": 71000000
}
```

**Exemple curl:**

```bash
curl -X POST http://localhost:3000/api/stocks/tickers/AAPL/prices \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-03-11",
    "open": 181.50,
    "high": 183.00,
    "low": 180.75,
    "close": 182.25,
    "adj_close": 182.25,
    "volume": 71000000
  }'
```

---

### **Dividends**

#### Obtenir dividends d'un ticker

```bash
GET /api/stocks/tickers/:symbol/dividends
```

**Exemple:**

```bash
curl http://localhost:3000/api/stocks/tickers/AAPL/dividends
```

#### Afegir dividend

```bash
POST /api/stocks/tickers/:symbol/dividends
Content-Type: application/json

{
  "date": "2026-03-05",
  "amount": 0.24
}
```

**Exemple curl:**

```bash
curl -X POST http://localhost:3000/api/stocks/tickers/AAPL/dividends \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-03-05", "amount": 0.24}'
```

---

### **Stock Splits**

#### Obtenir splits d'un ticker

```bash
GET /api/stocks/tickers/:symbol/splits
```

**Exemple:**

```bash
curl http://localhost:3000/api/stocks/tickers/AAPL/splits
```

#### Afegir stock split

```bash
POST /api/stocks/tickers/:symbol/splits
Content-Type: application/json

{
  "date": "2025-08-01",
  "numerator": 4,
  "denominator": 1,
  "split_ratio": "4:1"
}
```

**Exemple curl:**

```bash
curl -X POST http://localhost:3000/api/stocks/tickers/AAPL/splits \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2025-08-01",
    "numerator": 4,
    "denominator": 1,
    "split_ratio": "4:1"
  }'
```

---

### **🔄 Actualitzar des de Yahoo Finance**

#### Actualitzar dades d'un ticker des de Yahoo Finance API

Aquest endpoint connecta directament amb **Yahoo Finance API** per obtenir i guardar les dades més recents d'un ticker (preu del dia actual, informació de l'empresa, etc.).

```bash
POST /api/stocks/:symbol/update
```

**Funcionalitat:**

- Obté les dades en temps real de Yahoo Finance
- Crea el ticker si no existeix
- Actualitza la informació del ticker (nom, sector, indústria, etc.)
- Guarda o actualitza el preu del dia actual

**Exemple:**

```bash
curl -X POST http://localhost:3000/api/stocks/AAPL/update
```

**Resposta:**

```json
{
  "success": true,
  "message": "Dades actualitzades correctament per AAPL",
  "ticker": {
    "id": 1,
    "symbol": "AAPL",
    "name": "Apple Inc.",
    "currency": "USD"
  },
  "price": {
    "id": 123,
    "ticker_id": 1,
    "date": "2026-03-10",
    "open": "180.50",
    "high": "182.75",
    "low": "179.25",
    "close": "181.50",
    "adj_close": "181.50",
    "volume": 75000000
  },
  "quote": {
    "marketPrice": 181.5,
    "dayHigh": 182.75,
    "dayLow": 179.25,
    "volume": 75000000,
    "marketCap": 2800000000000
  }
}
```

**Exemples amb diferents tickers:**

```bash
# Actualitzar Microsoft
curl -X POST http://localhost:3000/api/stocks/MSFT/update

# Actualitzar Tesla
curl -X POST http://localhost:3000/api/stocks/TSLA/update

# Actualitzar un ticker nou (es crearà automàticament)
curl -X POST http://localhost:3000/api/stocks/NVDA/update
```

**Errors possibles:**

- `404`: Símbol no trobat a Yahoo Finance
- `400`: Símbol invàlid
- `500`: Error de connexió amb Yahoo Finance

---

## 🔧 Inicialització

### Amb Docker (Recomanat)

1. **Iniciar el projecte:**

```bash
docker-compose -f docker-compose.dev.yml up
```

Les taules es crearan automàticament amb dades d'exemple.

2. **Provar l'API:**

```bash
# Obtenir tots els tickers
curl http://localhost:3000/api/stocks/tickers

# Obtenir preus d'Apple
curl http://localhost:3000/api/stocks/tickers/AAPL/prices
```

### Desenvolupament local

1. **Executar l'script d'inicialització:**

```bash
psql -U postgres -d gringots -f init.sql
```

2. **Iniciar el servidor:**

```bash
npm run dev
```

---

## 📊 Estructura de Yahoo Finance API

Aquesta implementació replica l'estructura de dades de **Yahoo Finance API** (yfinance):

- **Ticker**: Objecte principal amb informació de la companyia
- **History**: Mètode que retorna dades OHLCV històriques
- **Dividends**: Historial de dividends
- **Splits**: Historial de splits

**Exemple de l'API original (Python):**

```python
import yfinance as yf

ticker = yf.Ticker("AAPL")

# Informació del ticker
info = ticker.info

# Dades històriques
history = ticker.history(period="1mo")  # Date, Open, High, Low, Close, Volume

# Dividends
dividends = ticker.dividends

# Splits
splits = ticker.splits
```

---

## 🗂️ Fitxers SQL

- **`init.sql`**: Script principal d'inicialització amb totes les taules
- **`migrations/001_create_stock_tables.sql`**: Migració específica per taules de cotitzacions

---

## 💡 Notes

- Els símbols de tickers sempre es guarden en **majúscules**
- Les dates utilitzen el format **YYYY-MM-DD**
- Els preus utilitzen **DECIMAL(20, 6)** per precisió
- Els índexs estan optimitzats per consultes per data descendent
- Les claus foranes tenen **ON DELETE CASCADE**

---

## 📚 Recursos

- [Yahoo Finance API (yfinance)](https://github.com/ranaroussi/yfinance)
- [Documentació yfinance](https://ranaroussi.github.io/yfinance/)

# 🚀 Quickstart

## Opció 1: Amb Docker (Recomanat)

### 1. Inicia el projecte

```bash
docker-compose -f docker-compose.dev.yml up
```

O utilitza l'script helper:

```bash
./docker.sh dev
```

### 2. Verifica que funciona

Obre el navegador a http://localhost:3000 o executa:

```bash
curl http://localhost:3000
```

### 3. Prova l'API

```bash
# Obtenir tots els usuaris
curl http://localhost:3000/api/users

# Crear un nou usuari
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Albus Dumbledore", "email": "albus@gringots.com"}'

# Obtenir tots els tickers de borsa
curl http://localhost:3000/api/stocks/tickers

# Obtenir preus d'Apple
curl http://localhost:3000/api/stocks/tickers/AAPL/prices

# 🆕 Actualitzar dades des de Yahoo Finance (temps real)
curl -X POST http://localhost:3000/api/stocks/AAPL/update

# Crear un nou ticker
curl -X POST http://localhost:3000/api/stocks/tickers \
  -H "Content-Type: application/json" \
  -d '{"symbol": "NVDA", "name": "NVIDIA Corporation", "sector": "Technology"}'
```

**Això és tot!** 🎉 Docker s'encarrega de tot: PostgreSQL, l'aplicació i fins i tot crea les taules amb dades d'exemple.

---

## Opció 2: Desenvolupament local (sense Docker)

### 1. Instal·la PostgreSQL

Si no tens PostgreSQL instal·lat, segueix les instruccions per al teu sistema operatiu.

### 2. Crea la base de dades

```bash
psql -U postgres
CREATE DATABASE gringots;
\q
```

### 3. Configura les variables d'entorn

```bash
cp .env.example .env
# Edita .env amb les teves credencials de PostgreSQL
```

### 4. Instal·la dependències

```bash
npm install
```

### 5. Executa l'script d'inicialització

```bash
psql -U postgres -d gringots -f init.sql
```

### 6. Inicia el servidor

```bash
npm run dev
```

### 7. Verifica que funciona

Obre el navegador a http://localhost:3000

---

## 📚 Següents passos

- Consulta [README.md](README.md) per més detalls
- Llegeix [README.DOCKER.md](README.DOCKER.md) per a la guia completa de Docker
- Veure [API_TESTS.md](API_TESTS.md) per exemples d'ús de l'API d'usuaris
- Veure [API_STOCKS.md](API_STOCKS.md) per exemples d'ús de l'API de cotitzacions de borsa

## 🛑 Aturar el projecte

### Amb Docker

```bash
docker-compose -f docker-compose.dev.yml down
# O
./docker.sh dev-down
```

### Desenvolupament local

Prem `Ctrl + C` al terminal

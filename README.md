# Gringots Backend

Backend API desenvolupat amb Node.js, TypeScript, Express i PostgreSQL.

## � Documentació

- **[Quickstart](QUICKSTART.md)** - Comença en 2 minuts ⚡
- **[Guia Docker](README.DOCKER.md)** - Instruccions detallades per utilitzar Docker
- **[Test API Usuaris](API_TESTS.md)** - Exemples de crides a l'API d'usuaris amb curl
- **[API Cotitzacions](API_STOCKS.md)** - Documentació completa de l'API de borsa (Yahoo Finance)

## 📈 Funcionalitats

- ✅ **API RESTful** amb Express i TypeScript
- ✅ **Base de dades PostgreSQL** amb models optimitzats
- ✅ **Gestió d'usuaris** (CRUD complet)
- 🆕 **API de cotitzacions de borsa** basada en Yahoo Finance:
  - Gestió de tickers/symbols (AAPL, MSFT, etc.)
  - Preus històrics (OHLCV - Open, High, Low, Close, Volume)
  - Historial de dividends
  - Historial de stock splits
  - 🔥 **Actualització en temps real** des de Yahoo Finance API
- ✅ **Docker & Docker Compose** per fàcil desplegament
- ✅ **Hot reload** en mode desenvolupament

## 🚀 Tecnologies

- **Node.js** - Runtime de JavaScript
- **TypeScript** - Superset tipat de JavaScript
- **Express** - Framework web per Node.js
- **PostgreSQL** - Base de dades relacional
- **yahoo-finance2** - Client per a Yahoo Finance API
- **ts-node-dev** - Hot reload per desenvolupament

## 📋 Prerequisits

### Desenvolupament local

- Node.js (v16 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

### Amb Docker

- Docker
- Docker Compose

## 🔧 Instal·lació

1. Clona el repositori:

```bash
git clone <url-del-repositori>
cd gringots-back
```

2. Instal·la les dependències:

```bash
npm install
```

3. Configura les variables d'entorn:

```bash
cp .env.example .env
```

Edita el fitxer `.env` amb les teves credencials de PostgreSQL:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gringots
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3000
NODE_ENV=development
```

4. Crea la base de dades:

```bash
psql -U postgres
CREATE DATABASE gringots;
\q
```

## 🏃‍♂️ Executar el projecte

### 🐳 Amb Docker (Recomanat)

#### Mode Desenvolupament (amb hot reload)

```bash
docker-compose -f docker-compose.dev.yml up
```

Això iniciarà:

- PostgreSQL a `localhost:5432`
- API a `http://localhost:3000`
- Hot reload activat (els canvis es detecten automàticament)

Per aturar els contenidors:

```bash
docker-compose -f docker-compose.dev.yml down
```

#### Mode Producció

```bash
docker-compose up -d
```

Per aturar:

```bash
docker-compose down
```

Per veure els logs:

```bash
docker-compose logs -f
```

Per reconstruir les imatges:

```bash
docker-compose up --build
```

#### Script helper (opcional)

Pots utilitzar l'script `docker.sh` per simplificar les comandes:

```bash
./docker.sh dev          # Inicia en mode desenvolupament
./docker.sh dev-build    # Reconstrueix i inicia en dev
./docker.sh prod         # Inicia en mode producció
./docker.sh logs         # Mostra logs
./docker.sh clean        # Neteja contenidors i volums
```

### 💻 Desenvolupament local (sense Docker)

### Mode desenvolupament (amb hot reload)

```bash
npm run dev
```

El servidor s'iniciarà a `http://localhost:3000` i es reiniciarà automàticament quan es detectin canvis als fitxers.

### Mode producció

```bash
npm run build
npm start
```

## 📚 Endpoints

### General

- `GET /` - Informació general de l'API
- `GET /health` - Health check i status de la base de dades
- `GET /api/test` - Test de connexió a PostgreSQL

### Usuaris (exemple)

- `GET /api/users` - Obtenir tots els usuaris
- `GET /api/users/:id` - Obtenir usuari per ID
- `POST /api/users` - Crear un nou usuari
- `PUT /api/users/:id` - Actualitzar usuari
- `DELETE /api/users/:id` - Eliminar usuari

## 📁 Estructura del projecte

```
gringots-back/
├── src/
│   ├── config/
│   │   └── database.ts           # Configuració de PostgreSQL
│   ├── controllers/
│   │   └── userController.ts     # Controlador d'usuaris (exemple)
│   ├── routes/
│   │   └── userRoutes.ts         # Rutes d'usuaris (exemple)
│   └── index.ts                  # Punt d'entrada de l'aplicació
├── dist/                         # Codi compilat (generat)
├── .env                          # Variables d'entorn (no es puja a git)
├── .env.example                  # Exemple de variables d'entorn
├── .gitignore
├── .dockerignore
├── Dockerfile                    # Imatge Docker per producció
├── Dockerfile.dev                # Imatge Docker per desenvolupament
├── docker-compose.yml            # Configuració Docker Compose (producció)
├── docker-compose.dev.yml        # Configuració Docker Compose (dev)
├── docker.sh                     # Script helper per Docker
├── init.sql                      # Script d'inicialització de la DB
├── package.json
├── tsconfig.json                 # Configuració de TypeScript
└── README.md
```

## 🛠️ Scripts disponibles

- `npm run dev` - Inicia el servidor en mode desenvolupament amb hot reload
- `npm run build` - Compila el projecte TypeScript a JavaScript
- `npm start` - Executa el servidor en mode producció

## 📝 Notes

- El projecte utilitza `ts-node-dev` per hot reload durant el desenvolupament
- Els tipus de TypeScript estan configurats de forma estricta
- La connexió a PostgreSQL es prova automàticament a l'iniciar el servidor
- **Docker Compose** configura automàticament la base de dades PostgreSQL
- En mode desenvolupament amb Docker, els canvis al codi es detecten automàticament
- Les dades de PostgreSQL es guarden en un volum persistent de Docker
- L'script `init.sql` crea automàticament una taula d'usuaris amb dades d'exemple a la primera execució
- Pots modificar `init.sql` per afegir les teves pròpies taules i dades inicials

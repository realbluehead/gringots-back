# Guia d'ús de Docker per Gringots Backend

Aquesta guia explica com utilitzar Docker i Docker Compose per executar el projecte.

## 🐳 Prerequisits

- Docker: [Instal·la Docker](https://docs.docker.com/get-docker/)
- Docker Compose: (Inclòs amb Docker Desktop)

## 🚀 Iniciar el projecte

### Mode Desenvolupament (Recomanat per desenvolupar)

```bash
docker-compose -f docker-compose.dev.yml up
```

O amb l'script helper:

```bash
./docker.sh dev
```

Això iniciarà:

- **PostgreSQL**: Base de dades a `localhost:5432`
- **Node.js API**: Servidor a `http://localhost:3000`
- **Hot Reload**: Els canvis al codi es detecten automàticament

### Mode Producció

```bash
docker-compose up -d
```

O amb l'script helper:

```bash
./docker.sh prod
```

El flag `-d` executa els contenidors en segon pla (detached mode).

## 📋 Comandes útils

### Veure logs

```bash
# Mode producció
docker-compose logs -f

# Mode desenvolupament
docker-compose -f docker-compose.dev.yml logs -f

# O amb l'script
./docker.sh logs
./docker.sh logs-dev
```

### Aturar els contenidors

```bash
# Mode producció
docker-compose down

# Mode desenvolupament
docker-compose -f docker-compose.dev.yml down

# O amb l'script
./docker.sh down
./docker.sh dev-down
```

### Reconstruir les imatges

Si has fet canvis al `Dockerfile` o `package.json`:

```bash
# Mode desenvolupament
docker-compose -f docker-compose.dev.yml up --build

# Mode producció
docker-compose up --build -d

# O amb l'script
./docker.sh dev-build
./docker.sh prod-build
```

### Neteja completa

Per eliminar contenidors i volums (això esborrarà les dades de la DB):

```bash
docker-compose down -v
docker-compose -f docker-compose.dev.yml down -v

# O amb l'script
./docker.sh clean
```

## 🗄️ Base de dades

### Inicialització automàtica

Quan inicies el projecte per primera vegada, l'script `init.sql` s'executa automàticament i crea:

- Taula `users` amb els camps: id, name, email, created_at, updated_at
- 3 usuaris d'exemple (Harry Potter, Hermione Granger, Ron Weasley)

### Connectar-se a PostgreSQL

Des de la teva màquina local:

```bash
psql -h localhost -p 5432 -U postgres -d gringots
# Password: postgres
```

O amb un client com DBeaver, pgAdmin, etc.:

- Host: `localhost`
- Port: `5432`
- Database: `gringots`
- User: `postgres`
- Password: `postgres`

Des d'un altre contenidor Docker:

```bash
docker exec -it gringots-postgres psql -U postgres -d gringots
```

## 🔧 Configuració

### Variables d'entorn

Pots modificar les variables d'entorn al fitxer `.env`:

```env
DB_HOST=postgres          # Nom del servei a docker-compose
DB_PORT=5432
DB_NAME=gringots
DB_USER=postgres
DB_PASSWORD=postgres
PORT=3000
NODE_ENV=development
```

### Ports

Per defecte:

- API: `3000`
- PostgreSQL: `5432`

Per canviar els ports, modifica el fitxer `.env` o els fitxers `docker-compose.yml`.

## 📝 Diferències entre mode dev i prod

| Característica   | Desenvolupament       | Producció             |
| ---------------- | --------------------- | --------------------- |
| Dockerfile       | `Dockerfile.dev`      | `Dockerfile`          |
| Hot Reload       | ✅ Sí (ts-node-dev)   | ❌ No                 |
| Volums codi      | ✅ Sí (./src muntada) | ❌ No (codi compilat) |
| Dependencies     | Totes                 | Només producció       |
| Build TypeScript | En temps real         | Build previ           |
| Node modules     | Al contenidor         | Copiats               |

## 🐛 Troubleshooting

### Port ja en ús

Si el port 3000 o 5432 ja està en ús:

```bash
# Atura el procés que utilitza el port
lsof -ti:3000 | xargs kill -9
lsof -ti:5432 | xargs kill -9

# O canvia el port al .env
```

### Error de connexió a PostgreSQL

Si l'aplicació no pot connectar-se a PostgreSQL:

1. Verifica que el contenidor de PostgreSQL estigui funcionant:

   ```bash
   docker ps
   ```

2. Comprova els logs de PostgreSQL:

   ```bash
   docker-compose logs postgres
   ```

3. Verifica que `DB_HOST=postgres` al fitxer `.env` (no `localhost`)

### Els canvis no es detecten (mode dev)

1. Verifica que els volums estiguin muntats correctament:

   ```bash
   docker-compose -f docker-compose.dev.yml config
   ```

2. Reinicia els contenidors:
   ```bash
   docker-compose -f docker-compose.dev.yml restart
   ```

### Netejar tot i començar de nou

```bash
# Atura i elimina tot
docker-compose down -v
docker-compose -f docker-compose.dev.yml down -v

# Elimina les imatges
docker rmi gringots-back-app

# Torna a iniciar
docker-compose -f docker-compose.dev.yml up --build
```

## 📚 Recursos addicionals

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [PostgreSQL Docker Image](https://hub.docker.com/_/postgres)
- [Node.js Docker Best Practices](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)

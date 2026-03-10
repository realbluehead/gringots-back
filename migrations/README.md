# Migracions de Base de Dades

Aquest directori conté les migracions SQL per al projecte Gringots.

## 📁 Estructura

```
migrations/
├── 001_create_stock_tables.sql   # Taules per cotitzacions de borsa
└── README.md                       # Aquest fitxer
```

## 🔢 Nomenclatura

Les migracions segueixen el patró:

```
XXX_description.sql
```

On:

- `XXX`: Número de migració (001, 002, 003...)
- `description`: Descripció breu de la migració

## 🚀 Executar Migracions

### Amb Docker

Les migracions s'executen automàticament quan s'inicia el contenidor:

```bash
docker-compose -f docker-compose.dev.yml up
```

### Manualment

Utilitzar l'script de migració:

```bash
./migrate.sh
```

O executar manualment cada fitxer:

```bash
psql -U postgres -d gringots -f migrations/001_create_stock_tables.sql
```

## 📝 Crear una Nova Migració

1. Crea un nou fitxer SQL amb el següent número de seqüència:

```bash
touch migrations/002_add_new_feature.sql
```

2. Escriu les teves sentències SQL:

```sql
-- 002_add_new_feature.sql

CREATE TABLE IF NOT EXISTS new_table (
    id SERIAL PRIMARY KEY,
    ...
);
```

3. Executa la migració amb `./migrate.sh`

## 📚 Migracions Existents

### 001_create_stock_tables.sql

Crea les taules necessàries per a l'API de cotitzacions de borsa:

- `tickers`: Informació de valors negociables (AAPL, MSFT, ...)
- `stock_prices`: Preus històrics OHLCV
- `dividends`: Historial de dividends
- `stock_splits`: Historial de splits

**Basat en**: Yahoo Finance API estructura de dades

## ⚠️ Notes Importants

- Les migracions són **idempotents**: poden executar-se múltiples vegades sense errors
- Utilitza sempre `CREATE TABLE IF NOT EXISTS`
- Utilitza sempre `ON CONFLICT DO NOTHING` per inserts de dades d'exemple
- Afegeix índexs per millorar el rendiment
- Documenta cada migració amb comentaris clars

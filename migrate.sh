#!/bin/bash

# Script per executar migracions de la base de dades

# Colors per output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=== Gringots - Migracions de Base de Dades ===${NC}"
echo ""

# Verificar si existeix .env
if [ ! -f .env ]; then
    echo -e "${RED}Error: No s'ha trobat el fitxer .env${NC}"
    echo "Copia .env.example a .env i configura les teves credencials"
    exit 1
fi

# Carregar variables d'entorn
source .env

# Configurar variables per defecte si no existeixen
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-gringots}
DB_USER=${DB_USER:-postgres}

echo -e "${YELLOW}Configuració:${NC}"
echo "  Host: $DB_HOST"
echo "  Port: $DB_PORT"
echo "  Database: $DB_NAME"
echo "  User: $DB_USER"
echo ""

# Funció per executar SQL
execute_sql() {
    local file=$1
    echo -e "${YELLOW}Executant: $file${NC}"
    
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "$file"
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ $file executat correctament${NC}"
        echo ""
    else
        echo -e "${RED}✗ Error executant $file${NC}"
        echo ""
        exit 1
    fi
}

# Executar init.sql
if [ -f "init.sql" ]; then
    execute_sql "init.sql"
else
    echo -e "${RED}Error: No s'ha trobat init.sql${NC}"
    exit 1
fi

# Executar migracions si existeix el directori
if [ -d "migrations" ]; then
    echo -e "${YELLOW}Executant migracions...${NC}"
    
    for migration in migrations/*.sql; do
        if [ -f "$migration" ]; then
            execute_sql "$migration"
        fi
    done
fi

echo -e "${GREEN}=== Totes les migracions s'han executat correctament ===${NC}"

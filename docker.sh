#!/bin/bash

# Colors per output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

case "$1" in
  dev)
    echo -e "${BLUE}🚀 Iniciant en mode desenvolupament...${NC}"
    docker-compose -f docker-compose.dev.yml up
    ;;
  dev-build)
    echo -e "${BLUE}🔨 Reconstruint i iniciant en mode desenvolupament...${NC}"
    docker-compose -f docker-compose.dev.yml up --build
    ;;
  dev-down)
    echo -e "${BLUE}🛑 Aturant contenidors de desenvolupament...${NC}"
    docker-compose -f docker-compose.dev.yml down
    ;;
  prod)
    echo -e "${BLUE}🚀 Iniciant en mode producció...${NC}"
    docker-compose up -d
    ;;
  prod-build)
    echo -e "${BLUE}🔨 Reconstruint i iniciant en mode producció...${NC}"
    docker-compose up --build -d
    ;;
  down)
    echo -e "${BLUE}🛑 Aturant contenidors de producció...${NC}"
    docker-compose down
    ;;
  logs)
    echo -e "${BLUE}📋 Mostrant logs...${NC}"
    docker-compose logs -f
    ;;
  logs-dev)
    echo -e "${BLUE}📋 Mostrant logs de desenvolupament...${NC}"
    docker-compose -f docker-compose.dev.yml logs -f
    ;;
  clean)
    echo -e "${BLUE}🧹 Netejant contenidors i volums...${NC}"
    docker-compose down -v
    docker-compose -f docker-compose.dev.yml down -v
    ;;
  *)
    echo "Usage: ./docker.sh {dev|dev-build|dev-down|prod|prod-build|down|logs|logs-dev|clean}"
    echo ""
    echo "Commands:"
    echo "  dev          - Inicia en mode desenvolupament"
    echo "  dev-build    - Reconstrueix i inicia en mode desenvolupament"
    echo "  dev-down     - Atura contenidors de desenvolupament"
    echo "  prod         - Inicia en mode producció"
    echo "  prod-build   - Reconstrueix i inicia en mode producció"
    echo "  down         - Atura contenidors de producció"
    echo "  logs         - Mostra logs de producció"
    echo "  logs-dev     - Mostra logs de desenvolupament"
    echo "  clean        - Neteja contenidors i volums"
    exit 1
    ;;
esac

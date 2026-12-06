#!/bin/bash
set -e

echo "======================================"
echo "CBT Software - Production Deployment"
echo "======================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"

if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Docker is installed${NC}"

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}✗ Docker Compose is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Docker Compose is installed${NC}"

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating .env from .env.example...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}⚠ Please edit .env with your production settings${NC}"
    echo -e "${YELLOW}Run this script again after configuration${NC}"
    exit 0
fi
echo -e "${GREEN}✓ .env file exists${NC}"

# Ask for confirmation
echo ""
echo -e "${YELLOW}This will:${NC}"
echo "1. Build Docker images"
echo "2. Start all services"
echo "3. Run database migrations"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled"
    exit 1
fi

# Build images
echo ""
echo -e "${YELLOW}Building Docker images...${NC}"
docker-compose -f docker-compose.prod.yml build --no-cache

# Start services
echo ""
echo -e "${YELLOW}Starting services...${NC}"
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to be healthy
echo ""
echo -e "${YELLOW}Waiting for services to be healthy...${NC}"
sleep 10

# Check status
echo ""
echo -e "${YELLOW}Service Status:${NC}"
docker-compose -f docker-compose.prod.yml ps

# Display URLs
echo ""
echo -e "${GREEN}======================================"
echo "Deployment Complete!"
echo "======================================"
echo ""
echo "Access your application at:"
echo -e "${GREEN}http://localhost${NC}"
echo ""
echo "API Documentation:"
echo -e "${GREEN}http://localhost/api/${NC}"
echo ""
echo "Django Admin:"
echo -e "${GREEN}http://localhost/admin/${NC}"
echo ""
echo "View logs:"
echo -e "${YELLOW}docker-compose -f docker-compose.prod.yml logs -f${NC}"
echo ""
echo "Stop services:"
echo -e "${YELLOW}docker-compose -f docker-compose.prod.yml down${NC}"
echo ""
echo "======================================"

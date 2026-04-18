#!/bin/bash
# 🔍 ResumeForge Environment Validation Script

echo "════════════════════════════════════════════════════════════════"
echo "🔍 ResumeForge Environment Variables Validation"
echo "════════════════════════════════════════════════════════════════"
echo ""

BACKEND_ENV="backend/.env"
FRONTEND_ENV="frontend/.env"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check backend .env
echo "📋 Checking Backend Environment Variables..."
if [ ! -f "$BACKEND_ENV" ]; then
  echo -e "${RED}❌ $BACKEND_ENV file not found${NC}"
  exit 1
fi

REQUIRED_VARS=(
  "MONGODB_URI"
  "JWT_SECRET"
  "ANTHROPIC_API_KEY"
  "GEMINI_API_KEY"
  "STRIPE_SECRET_KEY"
  "STRIPE_WEBHOOK_SECRET"
)

MISSING=0
for var in "${REQUIRED_VARS[@]}"; do
  if grep -q "^$var=" "$BACKEND_ENV"; then
    VALUE=$(grep "^$var=" "$BACKEND_ENV" | cut -d'=' -f2-)
    if [ -z "$VALUE" ] || [[ "$VALUE" == *"placeholder"* ]] || [[ "$VALUE" == *"YOUR_"* ]]; then
      echo -e "${YELLOW}⚠️  $var${NC} - Not configured"
      MISSING=$((MISSING + 1))
    else
      echo -e "${GREEN}✅ $var${NC} - Configured"
    fi
  else
    echo -e "${RED}❌ $var${NC} - Missing from .env"
    MISSING=$((MISSING + 1))
  fi
done

echo ""
echo "📋 Checking Frontend Environment Variables..."
if [ ! -f "$FRONTEND_ENV" ]; then
  echo -e "${RED}❌ $FRONTEND_ENV file not found${NC}"
  exit 1
fi

FRONTEND_VARS=(
  "VITE_API_URL"
  "VITE_STRIPE_PUBLIC_KEY"
)

for var in "${FRONTEND_VARS[@]}"; do
  if grep -q "^$var=" "$FRONTEND_ENV"; then
    VALUE=$(grep "^$var=" "$FRONTEND_ENV" | cut -d'=' -f2-)
    if [ -z "$VALUE" ] || [[ "$VALUE" == *"placeholder"* ]] || [[ "$VALUE" == *"YOUR_"* ]]; then
      echo -e "${YELLOW}⚠️  $var${NC} - Not configured"
      MISSING=$((MISSING + 1))
    else
      echo -e "${GREEN}✅ $var${NC} - Configured"
    fi
  else
    echo -e "${RED}❌ $var${NC} - Missing from .env"
    MISSING=$((MISSING + 1))
  fi
done

echo ""
echo "════════════════════════════════════════════════════════════════"
if [ $MISSING -eq 0 ]; then
  echo -e "${GREEN}✅ All environment variables are properly configured!${NC}"
  echo "════════════════════════════════════════════════════════════════"
  exit 0
else
  echo -e "${RED}❌ $MISSING environment variables are not configured${NC}"
  echo ""
  echo "Please follow the setup guide: SETUP.md"
  echo "════════════════════════════════════════════════════════════════"
  exit 1
fi

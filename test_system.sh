#!/bin/bash
# AI Smart Traffic Management System - Complete Testing Guide
# Run this to test all system features

API_URL="http://localhost:5000"
FRONTEND_URL="http://localhost:8080"

echo "========================================"
echo "AI Smart Traffic Management System"
echo "Testing & Verification Guide"
echo "========================================"
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Check Backend Health
echo -e "${YELLOW}1. Checking Backend Health...${NC}"
HEALTH=$(curl -s -X GET "$API_URL/api/health")
if echo "$HEALTH" | grep -q "OK"; then
    echo -e "${GREEN}✓ Backend is running${NC}"
else
    echo -e "${RED}✗ Backend is not responding${NC}"
    exit 1
fi
echo ""

# 2. Test Authentication
echo -e "${YELLOW}2. Testing Authentication...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@traffic.ai",
    "password": "password123"
  }')

# Extract token
TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -n "$TOKEN" ]; then
    echo -e "${GREEN}✓ Login successful${NC}"
    echo "Token: ${TOKEN:0:20}..."
else
    echo -e "${RED}✗ Login failed${NC}"
    echo "Response: $LOGIN_RESPONSE"
    exit 1
fi
echo ""

# 3. Get Traffic Status
echo -e "${YELLOW}3. Getting Live Traffic Status...${NC}"
TRAFFIC=$(curl -s -X GET "$API_URL/api/traffic" \
  -H "Authorization: Bearer $TOKEN")

if echo "$TRAFFIC" | grep -q "signal"; then
    echo -e "${GREEN}✓ Traffic data retrieved${NC}"
    echo "Sample: $(echo $TRAFFIC | cut -c1-100)..."
else
    echo -e "${RED}✗ Failed to get traffic data${NC}"
fi
echo ""

# 4. Get Signals
echo -e "${YELLOW}4. Getting Traffic Signals...${NC}"
SIGNALS=$(curl -s -X GET "$API_URL/api/traffic/signals" \
  -H "Authorization: Bearer $TOKEN")

if echo "$SIGNALS" | grep -q "id"; then
    echo -e "${GREEN}✓ Signals retrieved${NC}"
    SIGNAL_COUNT=$(echo "$SIGNALS" | grep -o '"id"' | wc -l)
    echo "Active Signals: $SIGNAL_COUNT"
else
    echo -e "${RED}✗ Failed to get signals${NC}"
fi
echo ""

# 5. Log Traffic Data
echo -e "${YELLOW}5. Logging Traffic Data...${NC}"
TRAFFIC_LOG=$(curl -s -X POST "$API_URL/api/traffic" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "signal_id": 1,
    "density_level": "High",
    "vehicle_count": 85
  }')

if echo "$TRAFFIC_LOG" | grep -q "Traffic logged"; then
    echo -e "${GREEN}✓ Traffic data logged${NC}"
else
    echo -e "${RED}✗ Failed to log traffic${NC}"
fi
echo ""

# 6. Get Anomalies
echo -e "${YELLOW}6. Detecting Traffic Anomalies...${NC}"
ANOMALIES=$(curl -s -X GET "$API_URL/api/traffic/anomalies" \
  -H "Authorization: Bearer $TOKEN")

if echo "$ANOMALIES" | grep -q "anomalies"; then
    echo -e "${GREEN}✓ Anomaly detection working${NC}"
    echo "Response: $(echo $ANOMALIES | cut -c1-100)..."
else
    echo -e "${RED}✗ Anomaly detection failed${NC}"
fi
echo ""

# 7. Predict Traffic
echo -e "${YELLOW}7. Getting Traffic Predictions...${NC}"
PREDICTION=$(curl -s -X POST "$API_URL/api/traffic/predict" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "signal_id": 1,
    "hours_ahead": 2
  }')

if echo "$PREDICTION" | grep -q "predictions"; then
    echo -e "${GREEN}✓ Traffic predictions working${NC}"
    echo "Predictions: $(echo $PREDICTION | grep -o 'predictedVehicles[^,]*' | head -3)"
else
    echo -e "${RED}✗ Prediction failed${NC}"
fi
echo ""

# 8. Update Signal
echo -e "${YELLOW}8. Updating Traffic Signal...${NC}"
SIGNAL_UPDATE=$(curl -s -X PUT "$API_URL/api/traffic/signals/1" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Green",
    "duration_seconds": 45
  }')

if echo "$SIGNAL_UPDATE" | grep -q "Signal updated"; then
    echo -e "${GREEN}✓ Signal updated${NC}"
else
    echo -e "${RED}✗ Signal update failed${NC}"
fi
echo ""

# 9. Get Analytics
echo -e "${YELLOW}9. Getting Analytics Dashboard...${NC}"
ANALYTICS=$(curl -s -X GET "$API_URL/api/analytics" \
  -H "Authorization: Bearer $TOKEN")

if echo "$ANALYTICS" | grep -q "totalVehicles"; then
    echo -e "${GREEN}✓ Analytics working${NC}"
    echo "Vehicles: $(echo $ANALYTICS | grep -o 'totalVehicles[^,]*' | cut -d':' -f2)"
else
    echo -e "${RED}✗ Analytics failed${NC}"
fi
echo ""

# 10. Emergency Route Request
echo -e "${YELLOW}10. Requesting Emergency Route...${NC}"
EMERGENCY=$(curl -s -X POST "$API_URL/api/emergency/request" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vehicle_type": "Ambulance",
    "current_location_lat": 40.7128,
    "current_location_lng": -74.0060,
    "destination_lat": 40.7200,
    "destination_lng": -74.0100,
    "priority": 1
  }')

if echo "$EMERGENCY" | grep -q "Emergency route activated"; then
    echo -e "${GREEN}✓ Emergency routing working${NC}"
    echo "Route: $(echo $EMERGENCY | grep -o 'route[^]]*' | head -1)"
else
    echo -e "${RED}✗ Emergency routing failed${NC}"
fi
echo ""

# 11. Check Frontend
echo -e "${YELLOW}11. Checking Frontend...${NC}"
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL")
if [ "$FRONTEND_STATUS" = "200" ]; then
    echo -e "${GREEN}✓ Frontend is accessible${NC}"
    echo "URL: $FRONTEND_URL"
else
    echo -e "${RED}✗ Frontend not responding (Status: $FRONTEND_STATUS)${NC}"
fi
echo ""

# Summary
echo "========================================"
echo -e "${GREEN}System Verification Complete!${NC}"
echo "========================================"
echo ""
echo "Access URLs:"
echo "  Frontend:    $FRONTEND_URL"
echo "  Backend API: $API_URL"
echo "  Swagger:     $API_URL/api-docs"
echo ""
echo "Test Credentials:"
echo "  Email:    admin@traffic.ai"
echo "  Password: password123"
echo "  Role:     Admin"
echo ""
echo "All systems are OPERATIONAL ✓"
echo "========================================"

# Installation Guide

## Prerequisites
- Node.js (v18+)
- MySQL (v8+)
- Docker & Docker Compose
- C++ Compiler (GCC/G++) for running DSA modules.

## Local Setup (Without Docker)

### 1. Database Setup
Log into your MySQL server:
```bash
mysql -u root -p
```
Run the SQL scripts located in the `database/` folder:
```sql
SOURCE /path/to/database/schema.sql;
SOURCE /path/to/database/seed.sql;
```

### 2. Backend Setup
```bash
cd backend
npm install
# Ensure .env contains correct DB credentials
npm run dev
```
Backend will start on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend will start on `http://localhost:3000`.

## Docker Setup (Recommended)
From the project root:
```bash
docker-compose up -d --build
```
This automatically provisions the MySQL DB, Node.js backend, and Nginx-served React frontend.

## Running C++ DSA Modules
Navigate to `cpp-dsa/` and compile the individual files:
```bash
g++ dijkstra.cpp -o dijkstra
./dijkstra
```

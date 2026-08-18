# Budget Tracker — MERN + Mongoose

A full-stack personal budget tracker built with MongoDB, Express, React, Node.js, and Mongoose.

## Features
- Register and login with JWT authentication
- Protected dashboard
- Add income and expense transactions
- Edit and delete transactions
- Monthly budget limit
- Dashboard summary: balance, income, expenses, budget usage
- Expense category breakdown
- Recent transactions
- Search/filter transactions
- Responsive UI
- MongoDB/Mongoose models and validation
- Error handling and loading states

## Requirements
- Node.js 18+
- MongoDB local or MongoDB Atlas

## Setup

### 1. Backend
```bash
cd backend
npm install
copy .env.example .env
# Linux/macOS: cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 2. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173
Backend API: http://localhost:5000

If using MongoDB Atlas, set `MONGO_URI` in `backend/.env`.

## Environment
`backend/.env`
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/budget_tracker
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

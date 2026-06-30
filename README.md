# CashPilot - Enterprise Financial Management & Accounting Platform

A full-stack MERN Finance ERP application for managing an organization's daily financial operations.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, Recharts
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth:** JWT, bcryptjs

## Features

- JWT Authentication with Role-Based Access Control (Admin / Employee)
- Dashboard with analytics charts and summary cards
- Employee Management (CRUD)
- Expense Management with approval workflow
- Accounts Payable & Receivable
- Payroll generation and viewing
- Budget Planning with utilization tracking
- Financial Reports with PDF export
- Audit Logs
- Search, filter, and pagination

## Project Structure

```
/client          → React frontend (Vite)
/server          → Express backend API
  /controllers   → Route handlers
  /routes        → API routes
  /models        → Mongoose schemas
  /middleware    → Auth middleware
  /config        → Database config
  /utils         → Helpers
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally (or update `MONGO_URI` in `server/.env`)

### 1. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Environment

Copy `server/.env.example` to `server/.env` and update values if needed:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cashpilot
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

### 3. Run the Application

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### 4. Create Your Account

1. Open http://localhost:5173/register
2. Register as **Admin** to set up the organization
3. Add employees, budgets, expenses, and other records from the dashboard

To reset the database and start over:

```bash
cd server
node utils/clearDatabase.js
```

## API Endpoints

| Module              | Endpoint              |
|---------------------|-----------------------|
| Auth                | `/api/auth`           |
| Employees           | `/api/employees`      |
| Expenses            | `/api/expenses`       |
| Accounts Payable    | `/api/vendors`        |
| Accounts Receivable | `/api/customers`      |
| Payroll             | `/api/payrolls`       |
| Budgets             | `/api/budgets`        |
| Reports             | `/api/dashboard`      |
| Audit Logs          | `/api/audit-logs`     |

## Role Permissions

**Admin:** Full access to all modules

**Employee:** Dashboard, Submit/View Expenses, View Payroll, Profile

## License

MIT

# Expense Tracker - MERN Stack

A full-stack personal finance management web application developed using the MERN stack. The application helps users track their income, manage expenses, set monthly budgets, and visualize their financial activities through an interactive dashboard.

## Project Overview

Expense Tracker is designed to simplify personal financial management by providing a centralized platform for recording transactions, monitoring spending habits, and managing monthly budgets.

The application uses JWT-based authentication, RESTful APIs, MongoDB database integration, and a responsive React frontend.

## Objectives

- Simplify personal financial management.
- Track daily income and expenses.
- Monitor monthly spending habits.
- Help users manage their financial budgets.
- Visualize financial information using interactive charts.
- Provide authenticated access to personal financial records.

## Features

### User Authentication

- User registration
- User login
- Password hashing using bcrypt
- JWT-based authentication
- Protected routes
- User logout

### Financial Dashboard

- Total income
- Total expenses
- Available balance
- Monthly budget overview
- Income and expense comparison chart
- Category-wise expense distribution
- Recent transaction history

### Transaction Management

- Add income and expense transactions
- Edit existing transactions
- Delete transactions
- Search transactions
- Filter transactions by type
- Filter transactions by category
- Filter transactions by month
- Export filtered transactions as CSV

### Budget Management

- Create monthly budgets
- Update monthly spending limits
- Calculate monthly expenses
- Display remaining budget
- Visualize budget utilization
- Warning when spending reaches 80%
- Alert when the budget limit is reached or exceeded
- View monthly budget history

### User Interface

- Modern dark-themed interface
- Responsive design
- Mobile-friendly navigation
- Interactive charts
- Loading indicators
- Form validation
- Success and error notifications

## Technology Stack

| Category | Technology |
|----------|------------|
| Frontend | React.js |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |
| HTTP Client | Axios |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |
| Styling | CSS3 |
| Build Tool | Vite |
| Version Control | Git |
| Repository Hosting | GitHub |
| Development Environment | Visual Studio Code |
| Planned Frontend Deployment | Vercel |
| Planned Backend Deployment | Render |

## System Architecture

```text
+---------------------------+
|           User            |
+-------------+-------------+
              |
              v
+---------------------------+
|      React Frontend       |
| Dashboard / Transactions  |
| Login / Register / Budget |
+-------------+-------------+
              |
              | HTTP / REST API
              | Axios / JWT
              v
+---------------------------+
|    Node.js + Express.js   |
| Routes / Controllers      |
| Authentication Middleware |
+-------------+-------------+
              |
              | Mongoose
              v
+---------------------------+
|          MongoDB          |
| Users / Transactions      |
| Budgets                   |
+---------------------------+
```

## Project Folder Structure

```text
expense-tracker/
|
|-- Backend/
|   |-- config/
|   |   |-- db.js
|   |
|   |-- controllers/
|   |   |-- authController.js
|   |   |-- transactionController.js
|   |   |-- budgetController.js
|   |
|   |-- middleware/
|   |   |-- authMiddleware.js
|   |
|   |-- models/
|   |   |-- User.js
|   |   |-- Transaction.js
|   |   |-- Budget.js
|   |
|   |-- routes/
|   |   |-- authRoutes.js
|   |   |-- transactionRoutes.js
|   |   |-- budgetRoutes.js
|   |
|   |-- .env.example
|   |-- package.json
|   |-- server.js
|
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |   |-- Navbar.jsx
|   |   |   |-- ProtectedRoute.jsx
|   |   |
|   |   |-- context/
|   |   |   |-- AuthContext.jsx
|   |   |
|   |   |-- pages/
|   |   |   |-- Login.jsx
|   |   |   |-- Register.jsx
|   |   |   |-- Dashboard.jsx
|   |   |   |-- Transactions.jsx
|   |   |   |-- Budget.jsx
|   |   |
|   |   |-- services/
|   |   |   |-- api.js
|   |   |
|   |   |-- App.jsx
|   |   |-- index.css
|   |   |-- main.jsx
|   |
|   |-- .env.example
|   |-- index.html
|   |-- package.json
|   |-- vercel.json
|   |-- vite.config.js
|
|-- .gitignore
|-- README.md
```

## Prerequisites

Install the following software before running the application:

- Node.js (supported LTS version, 22 or later)
- npm
- Git
- Visual Studio Code
- MongoDB Atlas account or local MongoDB installation

## Installation and Setup

### Step 1: Obtain the Project

Clone the GitHub repository or download the project source code.

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd expense-tracker
```

Replace YOUR_GITHUB_REPOSITORY_URL with the actual repository URL.

### Step 2: Backend Setup

Open a terminal in the project folder.

```bash
cd Backend
npm install
```

Create a file named `.env` inside the Backend folder using `.env.example` as a reference.

Add the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
CLIENT_URL=http://localhost:5173
```

Replace the MongoDB connection string and JWT secret with valid values.

Start the backend development server:

```bash
npm run dev
```

Alternatively, start the backend using:

```bash
npm start
```

Backend URL:

```text
http://localhost:5000
```

### Step 3: Frontend Setup

Open another terminal in the main project folder.

```bash
cd frontend
npm install
```

Create a file named `.env` inside the frontend folder.

Add the following environment variable:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Open the frontend URL in a web browser.

Both the frontend and backend servers must be running.

## MongoDB Database

The application uses three main MongoDB collections.

### Users Collection

| Field | Data Type |
|-------|-----------|
| name | String |
| email | String |
| password | String |
| createdAt | Date |
| updatedAt | Date |

Passwords are stored as bcrypt hashes rather than plain text.

### Transactions Collection

| Field | Data Type |
|-------|-----------|
| userId | ObjectId |
| title | String |
| amount | Number |
| type | String |
| category | String |
| date | Date |
| description | String |
| createdAt | Date |
| updatedAt | Date |

### Budgets Collection

| Field | Data Type |
|-------|-----------|
| userId | ObjectId |
| month | String |
| amount | Number |
| createdAt | Date |
| updatedAt | Date |

Each user can maintain one budget per month.

## REST API Endpoints

### Authentication APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/profile | Retrieve user profile |

### Transaction APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/transactions | Retrieve transactions |
| POST | /api/transactions | Create a transaction |
| PUT | /api/transactions/:id | Update a transaction |
| DELETE | /api/transactions/:id | Delete a transaction |

### Budget APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/budgets | Retrieve monthly budgets |
| POST | /api/budgets | Create or update a budget |

### Health Check API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Check backend availability |

## Authentication

Protected API endpoints require a valid JWT access token.

The token must be included in the HTTP request header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

The authentication middleware verifies the token and identifies the authenticated user.

Transaction and budget queries are restricted to the authenticated user's records.

## Financial Calculations

### Available Balance

```text
Available Balance = Total Income - Total Expenses
```

### Remaining Budget

```text
Remaining Budget = Monthly Budget - Monthly Expenses
```

### Budget Utilization

```text
Budget Utilization (%) =
(Monthly Expenses / Monthly Budget) x 100
```

### Budget Status

| Utilization | Status |
|-------------|--------|
| Below 80% | Within Budget |
| 80% to below 100% | Near Limit |
| Exactly 100% | Limit Reached |
| Above 100% | Over Budget |

## Application Workflow

1. The user registers an account.
2. The user logs in using their email and password.
3. The backend verifies the credentials.
4. A JWT token is generated.
5. The user accesses the financial dashboard.
6. The user adds income and expense transactions.
7. Transaction details are stored in MongoDB.
8. The dashboard calculates financial summaries.
9. The user creates a monthly budget.
10. The application displays budget utilization.
11. The user can filter, edit, delete, or export transactions.
12. The user logs out when finished.

## Security Features

- Password hashing using bcryptjs
- JWT authentication
- Protected frontend routes
- Backend authentication middleware
- User-specific transaction and budget access
- Server-side input validation
- Environment variables for confidential credentials
- CORS configuration
- Gitignore protection for private environment files
- CSV formula injection mitigation

## Production Build

To generate the frontend production build:

```bash
cd frontend
npm install
npm run build
```

The generated production files are available in the `dist` folder.

To preview the production build locally:

```bash
npm run preview
```

## Deployment Guide

### Backend Deployment - Render

1. Push the project source code to GitHub.
2. Sign in to Render.
3. Create a new Web Service.
4. Connect the GitHub repository.
5. Set the root directory to `Backend`.
6. Select Node.js as the runtime.
7. Set the build command to `npm install`.
8. Set the start command to `npm start`.
9. Configure the required environment variables.
10. Deploy the backend service.

Required environment variables:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
CLIENT_URL=https://your-frontend.vercel.app
```

Use the PORT environment variable provided by Render.

Ensure MongoDB Atlas permits connections from the backend hosting environment.

### Frontend Deployment - Vercel

1. Sign in to Vercel.
2. Import the GitHub repository.
3. Select the `frontend` root directory.
4. Select Vite as the framework.
5. Set the build command to `npm run build`.
6. Set the output directory to `dist`.
7. Configure the frontend environment variable.
8. Deploy the frontend application.

Required environment variable:

```env
VITE_API_URL=https://your-backend.onrender.com/api
```

Replace the example URL with the actual deployed backend URL.

After deployment, update the backend CLIENT_URL with the actual Vercel frontend URL.

## Testing Checklist

- [ ] User registration
- [ ] User login
- [ ] Invalid credential handling
- [ ] Protected route access
- [ ] Add income transaction
- [ ] Add expense transaction
- [ ] Edit transaction
- [ ] Delete transaction
- [ ] Search transactions
- [ ] Filter transactions
- [ ] CSV export
- [ ] Dashboard calculations
- [ ] Chart visualization
- [ ] Create monthly budget
- [ ] Update monthly budget
- [ ] Budget warning alerts
- [ ] User data isolation
- [ ] Responsive mobile layout
- [ ] User logout
- [ ] Production build
- [ ] Deployment verification

## Future Enhancements

- Recurring transactions
- Custom transaction categories
- Savings goals
- Email notifications
- PDF financial reports
- Multi-currency support
- Bank account integration
- Advanced financial analytics
- Two-factor authentication

## Project Status

Source code development is complete as planned.

Local installation, database configuration, functional testing, and production deployment must be verified before final submission.

## Developer

**Mathivanan M A**

- Degree: B.Tech Information Technology
- Institution: Sri Sairam Engineering College
- Project Type: Full Stack Development Internship Project
- Project Domain: Personal Finance Management
- Technology: MERN Stack

## Acknowledgements

This project was developed as part of a full-stack development internship to demonstrate practical knowledge of frontend development, backend development, database management, authentication, REST APIs, and application deployment.

---

**Expense Tracker - Manage your money. Build a better future.**
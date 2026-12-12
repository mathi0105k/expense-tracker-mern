import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  ArrowRight,
  LoaderCircle,
  AlertCircle
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#84cc16"
];

// Format currency in Indian Rupees
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);

// Get current month
const getCurrentMonth = () => {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
};

const Dashboard = () => {
  const { user } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [transactionResponse, budgetResponse] =
        await Promise.all([
          api.get("/transactions"),
          api.get("/budgets")
        ]);

      setTransactions(transactionResponse.data);
      setBudgets(budgetResponse.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Calculate total income
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  // Calculate total expenses
  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  // Calculate available balance
  const balance = totalIncome - totalExpenses;

  // Current month expenses
  const currentMonth = getCurrentMonth();

  const monthlyExpenses = transactions
    .filter(
      (item) =>
        item.type === "expense" &&
        item.date.slice(0, 7) === currentMonth
    )
    .reduce((sum, item) => sum + Number(item.amount), 0);

  // Current month budget
  const currentBudget = budgets.find(
    (item) => item.month === currentMonth
  );

  const budgetAmount = Number(currentBudget?.amount || 0);

  const budgetPercentage =
    budgetAmount > 0
      ? (monthlyExpenses / budgetAmount) * 100
      : 0;

  // Group expenses by category
  const categoryTotals = transactions
    .filter(
      (item) =>
        item.type === "expense" &&
        item.date.slice(0, 7) === currentMonth
    )
    .reduce((result, item) => {
      const category = item.category || "Other";

      result[category] =
        (result[category] || 0) + Number(item.amount);

      return result;
    }, Object.create(null));

  const categoryData = Object.entries(categoryTotals).map(
    ([name, value]) => ({
      name,
      value
    })
  );

  // Prepare last six months of chart data
  const monthlyData = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();

    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    const monthKey = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    const monthTransactions = transactions.filter(
      (item) => item.date.slice(0, 7) === monthKey
    );

    const income = monthTransactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expense = monthTransactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    monthlyData.push({
      month: date.toLocaleString("en-IN", {
        month: "short"
      }),
      Income: income,
      Expenses: expense
    });
  }

  // Recent five transactions
  const recentTransactions = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.date) - new Date(a.date) ||
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  // Summary cards
  const summaryCards = [
    {
      title: "Total Income",
      amount: totalIncome,
      icon: TrendingUp,
      color: "green"
    },
    {
      title: "Total Expenses",
      amount: totalExpenses,
      icon: TrendingDown,
      color: "red"
    },
    {
      title: "Available Balance",
      amount: balance,
      icon: Wallet,
      color: "blue"
    },
    {
      title: "Monthly Budget",
      amount: budgetAmount,
      icon: PiggyBank,
      color: "purple"
    }
  ];

  if (loading) {
    return (
      <div className="loading-screen">
        <LoaderCircle size={40} className="spinner" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <main className="page-container">

      {/* Dashboard header */}
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome back, {user?.name || "User"}!
            Here is your financial overview.
          </p>
        </div>

        <Link to="/transactions" className="primary-btn">
          <Plus size={20} />
          Add Transaction
        </Link>
      </div>

      {/* Error message */}
      {error && (
        <div className="error-message" role="alert">
          <AlertCircle size={20} />
          <span>{error}</span>

          <button
            type="button"
            className="secondary-btn"
            onClick={fetchData}
          >
            Retry
          </button>
        </div>
      )}

      {!error && (
        <>
          {/* Financial summary cards */}
          <div className="stats-grid">
            {summaryCards.map(
              ({ title, amount, icon: Icon, color }) => (
                <div className="stat-card" key={title}>
                  <div className={`stat-icon ${color}`}>
                    <Icon size={25} />
                  </div>

                  <div className="stat-content">
                    <p>{title}</p>
                    <h2>{formatCurrency(amount)}</h2>
                  </div>
                </div>
              )
            )}
          </div>

          {/* Monthly budget progress */}
          <div className="panel budget-overview">
            <div className="panel-header">
              <h2>Monthly Budget Overview</h2>

              <Link to="/budget" className="text-link">
                Manage Budget
                <ArrowRight size={17} />
              </Link>
            </div>

            {budgetAmount > 0 ? (
              <>
                <div className="budget-details">
                  <span>
                    Spent: {formatCurrency(monthlyExpenses)}
                  </span>

                  <span>
                    Limit: {formatCurrency(budgetAmount)}
                  </span>
                </div>

                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label="Monthly budget usage"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(
                    budgetPercentage,
                    100
                  )}
                >
                  <div
                    className={`progress-fill ${
                      budgetPercentage >= 100
                        ? "danger"
                        : budgetPercentage >= 80
                        ? "warning"
                        : "safe"
                    }`}
                    style={{
                      width: `${Math.min(
                        budgetPercentage,
                        100
                      )}%`
                    }}
                  />
                </div>

                <div className="budget-details">
                  <span>
                    {budgetPercentage.toFixed(1)}% used
                  </span>

                  <span
                    className={
                      monthlyExpenses > budgetAmount
                        ? "expense-text"
                        : "income-text"
                    }
                  >
                    {monthlyExpenses > budgetAmount
                      ? `Over budget by ${formatCurrency(
                          monthlyExpenses - budgetAmount
                        )}`
                      : `Remaining: ${formatCurrency(
                          budgetAmount - monthlyExpenses
                        )}`}
                  </span>
                </div>
              </>
            ) : (
              <p className="empty-state">
                No budget has been set for this month.
              </p>
            )}
          </div>

          {/* Financial charts */}
          <div className="charts-grid">

            {/* Monthly income and expense chart */}
            <div className="panel">
              <div className="panel-header">
                <h2>Income vs Expenses</h2>
              </div>

              <p className="chart-subtitle">
                Financial activity over the last six months
              </p>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                  />

                  <XAxis dataKey="month" stroke="#94a3b8" />

                  <YAxis
                    stroke="#94a3b8"
                    tickFormatter={(value) =>
                      value >= 1000
                        ? `₹${value / 1000}k`
                        : `₹${value}`
                    }
                  />

                  <Tooltip
                    formatter={(value) =>
                      formatCurrency(Number(value))
                    }
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#ffffff"
                    }}
                    itemStyle={{ color: "#e2e8f0" }}
                  />

                  <Legend />

                  <Bar
                    dataKey="Income"
                    fill="#10b981"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="Expenses"
                    fill="#ef4444"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Expense category chart */}
            <div className="panel">
              <div className="panel-header">
                <h2>Expense Breakdown</h2>
              </div>

              <p className="chart-subtitle">
                Current month expenses by category
              </p>

              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) =>
                        formatCurrency(Number(value))
                      }
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                        color: "#ffffff"
                      }}
                      itemStyle={{ color: "#e2e8f0" }}
                    />

                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state chart-empty">
                  <PiggyBank size={45} />
                  <p>No expense data available this month.</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent transactions */}
          <div className="panel">
            <div className="panel-header">
              <h2>Recent Transactions</h2>

              <Link
                to="/transactions"
                className="text-link"
              >
                View All
                <ArrowRight size={17} />
              </Link>
            </div>

            {recentTransactions.length > 0 ? (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentTransactions.map((item) => (
                      <tr key={item._id}>
                        <td>{item.title}</td>
                        <td>{item.category}</td>

                        <td>
                          {new Date(item.date).toLocaleDateString(
                            "en-IN",
                            { timeZone: "UTC" }
                          )}
                        </td>

                        <td>
                          <span
                            className={`type-badge ${item.type}`}
                          >
                            {item.type}
                          </span>
                        </td>

                        <td
                          className={
                            item.type === "income"
                              ? "income-text"
                              : "expense-text"
                          }
                        >
                          {item.type === "income" ? "+" : "-"}
                          {formatCurrency(item.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <Wallet size={45} />
                <p>No transactions available.</p>

                <Link
                  to="/transactions"
                  className="primary-btn"
                >
                  <Plus size={18} />
                  Add Your First Transaction
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </main>
  );
};

export default Dashboard;
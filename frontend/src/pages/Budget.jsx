import { useState, useEffect } from "react";

import {
  PiggyBank,
  Wallet,
  TrendingDown,
  CalendarDays,
  Save,
  Pencil,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  X
} from "lucide-react";

import api from "../services/api";

// Get current month
const getCurrentMonth = () => {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
};

// Format currency in Indian Rupees
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);

// Format month for display
const formatMonth = (month) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    }
  );

const Budget = () => {
  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [selectedMonth, setSelectedMonth] = useState(
    getCurrentMonth
  );

  const [amount, setAmount] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch budgets and transactions
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [budgetResponse, transactionResponse] =
        await Promise.all([
          api.get("/budgets"),
          api.get("/transactions")
        ]);

      setBudgets(budgetResponse.data);
      setTransactions(transactionResponse.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to load budget information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update amount when selected month changes
  useEffect(() => {
    const existingBudget = budgets.find(
      (item) => item.month === selectedMonth
    );

    setAmount(
      existingBudget ? String(existingBudget.amount) : ""
    );
  }, [selectedMonth, budgets]);

  // Calculate expenses for a particular month
  const getMonthlyExpenses = (month) =>
    transactions
      .filter(
        (item) =>
          item.type === "expense" &&
          item.date.slice(0, 7) === month
      )
      .reduce(
        (sum, item) => sum + Number(item.amount),
        0
      );

  // Selected month budget
  const selectedBudget = budgets.find(
    (item) => item.month === selectedMonth
  );

  const budgetAmount = Number(selectedBudget?.amount || 0);

  const monthlyExpenses = getMonthlyExpenses(
    selectedMonth
  );

  const remainingBudget = budgetAmount - monthlyExpenses;

  const budgetPercentage =
    budgetAmount > 0
      ? (monthlyExpenses / budgetAmount) * 100
      : 0;

  // Create or update monthly budget
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const budgetValue = Number(amount);

    if (
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedMonth) ||
      !Number.isFinite(budgetValue) ||
      budgetValue < 1
    ) {
      setError(
        "Please select a valid month and enter a budget of at least ₹1."
      );
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/budgets", {
        month: selectedMonth,
        amount: budgetValue
      });

      const savedBudget = response.data;

      setBudgets((previous) => {
        const existing = previous.some(
          (item) => item.month === savedBudget.month
        );

        if (existing) {
          return previous.map((item) =>
            item.month === savedBudget.month
              ? savedBudget
              : item
          );
        }

        return [savedBudget, ...previous];
      });

      setSuccess("Monthly budget saved successfully.");
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to save budget."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Edit an existing budget
  const handleEdit = (budget) => {
    setSelectedMonth(budget.month);
    setAmount(String(budget.amount));
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Get budget status
  const getBudgetStatus = (percentage) => {
    if (percentage > 100) {
      return "Over Budget";
    }

    if (percentage === 100) {
      return "Limit Reached";
    }

    if (percentage >= 80) {
      return "Near Limit";
    }

    return "Within Budget";
  };

  // Get progress bar color
  const getProgressClass = (percentage) => {
    if (percentage >= 100) return "danger";
    if (percentage >= 80) return "warning";
    return "safe";
  };

  // Sort budget history
  const sortedBudgets = [...budgets].sort(
    (a, b) => b.month.localeCompare(a.month)
  );

  if (loading) {
    return (
      <div className="loading-screen">
        <LoaderCircle
          size={40}
          className="spinner"
        />

        <p>Loading budgets...</p>
      </div>
    );
  }

  return (
    <main className="page-container">

      {/* Page header */}
      <div className="page-header">
        <div>
          <h1>Budget Management</h1>

          <p>
            Set monthly spending limits and manage
            your expenses effectively.
          </p>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="error-message" role="alert">
          <AlertCircle size={20} />

          <span>{error}</span>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="success-message" role="status">
          <CheckCircle size={20} />

          <span>{success}</span>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Budget form */}
      <div className="panel">
        <div className="panel-header">
          <h2>Set Monthly Budget</h2>
          <CalendarDays size={23} />
        </div>

        <form
          className="budget-form"
          onSubmit={handleSubmit}
        >
          <div className="form-grid">

            <div className="form-group">
              <label htmlFor="budgetMonth">
                Select Month
              </label>

              <input
                id="budgetMonth"
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setSuccess("");
                  setError("");
                }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="budgetAmount">
                Budget Amount (₹)
              </label>

              <input
                id="budgetAmount"
                type="number"
                min="1"
                step="0.01"
                placeholder="Example: 15000"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value)
                }
                required
              />
            </div>

          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="primary-btn"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    size={19}
                    className="spinner"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={19} />

                  {selectedBudget
                    ? "Update Budget"
                    : "Save Budget"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Monthly overview */}
      <div className="page-header">
        <div>
          <h2>
            {selectedMonth
              ? formatMonth(selectedMonth)
              : "Monthly"} Overview
          </h2>

          <p>Track your monthly spending progress.</p>
        </div>
      </div>

      {/* Budget summary cards */}
      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon purple">
            <PiggyBank size={25} />
          </div>

          <div className="stat-content">
            <p>Monthly Budget</p>
            <h2>{formatCurrency(budgetAmount)}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">
            <TrendingDown size={25} />
          </div>

          <div className="stat-content">
            <p>Total Expenses</p>

            <h2 className="expense-text">
              {formatCurrency(monthlyExpenses)}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Wallet size={25} />
          </div>

          <div className="stat-content">
            <p>Remaining Budget</p>

            <h2
              className={
                remainingBudget < 0
                  ? "expense-text"
                  : "income-text"
              }
            >
              {selectedBudget
                ? formatCurrency(remainingBudget)
                : "Not set"}
            </h2>
          </div>
        </div>

      </div>

      {/* Budget progress */}
      <div className="panel budget-overview">
        <div className="panel-header">
          <h2>Budget Progress</h2>

          {selectedBudget && (
            <span
              className={`budget-status ${getProgressClass(
                budgetPercentage
              )}`}
            >
              {getBudgetStatus(budgetPercentage)}
            </span>
          )}
        </div>

        {selectedBudget ? (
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
              aria-label="Budget usage"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(
                budgetPercentage,
                100
              )}
            >
              <div
                className={`progress-fill ${getProgressClass(
                  budgetPercentage
                )}`}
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

              <span>
                {Math.max(
                  0,
                  100 - budgetPercentage
                ).toFixed(1)}% remaining
              </span>
            </div>

            {/* Budget warnings */}
            {budgetPercentage > 100 ? (
              <div className="budget-alert danger">
                <AlertTriangle size={23} />

                <div>
                  <strong>Budget Exceeded!</strong>

                  <p>
                    You have exceeded your monthly
                    budget by{" "}
                    {formatCurrency(
                      monthlyExpenses - budgetAmount
                    )}.
                  </p>
                </div>
              </div>
            ) : budgetPercentage === 100 ? (
              <div className="budget-alert danger">
                <AlertTriangle size={23} />

                <div>
                  <strong>Budget Limit Reached!</strong>

                  <p>
                    You have used your entire monthly
                    budget.
                  </p>
                </div>
              </div>
            ) : budgetPercentage >= 80 ? (
              <div className="budget-alert warning">
                <AlertTriangle size={23} />

                <div>
                  <strong>Budget Warning!</strong>

                  <p>
                    You have used more than or equal to
                    80% of your monthly budget.
                  </p>
                </div>
              </div>
            ) : (
              <div className="budget-alert safe">
                <CheckCircle size={23} />

                <div>
                  <strong>You're Within Budget!</strong>

                  <p>
                    You have{" "}
                    {formatCurrency(remainingBudget)}{" "}
                    remaining in your monthly budget.
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <PiggyBank size={48} />

            <h3>No budget set</h3>

            <p>
              Set a monthly budget using the form above.
            </p>
          </div>
        )}
      </div>

      {/* Budget history */}
      <div className="panel">
        <div className="panel-header">
          <h2>Budget History</h2>

          <span className="record-count">
            {sortedBudgets.length} records
          </span>
        </div>

        {sortedBudgets.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Budget</th>
                  <th>Expenses</th>
                  <th>Remaining</th>
                  <th>Usage</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {sortedBudgets.map((budget) => {
                  const spent = getMonthlyExpenses(
                    budget.month
                  );

                  const remaining =
                    Number(budget.amount) - spent;

                  const percentage =
                    (spent / Number(budget.amount)) * 100;

                  return (
                    <tr key={budget._id}>
                      <td>{formatMonth(budget.month)}</td>

                      <td>
                        {formatCurrency(budget.amount)}
                      </td>

                      <td className="expense-text">
                        {formatCurrency(spent)}
                      </td>

                      <td
                        className={
                          remaining < 0
                            ? "expense-text"
                            : "income-text"
                        }
                      >
                        {formatCurrency(remaining)}
                      </td>

                      <td>{percentage.toFixed(1)}%</td>

                      <td>
                        <span
                          className={`budget-status ${getProgressClass(
                            percentage
                          )}`}
                        >
                          {getBudgetStatus(percentage)}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="icon-btn edit-btn"
                          onClick={() => handleEdit(budget)}
                          disabled={submitting}
                          title="Edit budget"
                          aria-label={`Edit budget for ${formatMonth(
                            budget.month
                          )}`}
                        >
                          <Pencil size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <PiggyBank size={48} />

            <h3>No budget history</h3>

            <p>
              Create your first monthly budget to
              start tracking your spending.
            </p>
          </div>
        )}
      </div>
    </main>
  );
};

export default Budget;
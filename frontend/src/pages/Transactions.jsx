import { useState, useEffect } from "react";

import {
  Plus,
  Search,
  Download,
  Pencil,
  Trash2,
  X,
  Wallet,
  LoaderCircle,
  AlertCircle,
  CheckCircle
} from "lucide-react";

import api from "../services/api";

// Transaction categories
const categories = {
  income: [
    "Salary",
    "Freelance",
    "Business",
    "Investment",
    "Gift",
    "Other"
  ],
  expense: [
    "Food",
    "Transport",
    "Shopping",
    "Entertainment",
    "Education",
    "Healthcare",
    "Rent",
    "Utilities",
    "Travel",
    "Other"
  ]
};

// Get today's local date
const getToday = () => {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
};

// Default transaction form
const initialForm = () => ({
  title: "",
  amount: "",
  type: "expense",
  category: "Food",
  date: getToday(),
  description: ""
});

// Format currency
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(amount);

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch transactions
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/transactions");

      setTransactions(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to load transactions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "type") {
      setForm((previous) => ({
        ...previous,
        type: value,
        category: categories[value][0]
      }));
    } else {
      setForm((previous) => ({
        ...previous,
        [name]: value
      }));
    }
  };

  // Open add transaction form
  const openAddForm = () => {
    setForm(initialForm());
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Open edit transaction form
  const openEditForm = (transaction) => {
    setForm({
      title: transaction.title,
      amount: String(transaction.amount),
      type: transaction.type,
      category: transaction.category,
      date: transaction.date.slice(0, 10),
      description: transaction.description || ""
    });

    setEditingId(transaction._id);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Close transaction form
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm());
  };

  // Add or update transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const amount = Number(form.amount);

    if (
      !form.title.trim() ||
      !Number.isFinite(amount) ||
      amount < 0.01 ||
      !form.category ||
      !form.date
    ) {
      setError("Please enter valid transaction details.");
      return;
    }

    const transactionData = {
      title: form.title.trim(),
      amount,
      type: form.type,
      category: form.category,
      date: form.date,
      description: form.description.trim()
    };

    try {
      setSubmitting(true);

      if (editingId) {
        const response = await api.put(
          `/transactions/${editingId}`,
          transactionData
        );

        setTransactions((previous) =>
          previous.map((item) =>
            item._id === editingId
              ? response.data
              : item
          )
        );

        setSuccess("Transaction updated successfully.");
      } else {
        const response = await api.post(
          "/transactions",
          transactionData
        );

        setTransactions((previous) => [
          response.data,
          ...previous
        ]);

        setSuccess("Transaction added successfully.");
      }

      closeForm();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to save transaction."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete transaction
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await api.delete(`/transactions/${id}`);

      setTransactions((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (editingId === id) {
        closeForm();
      }

      setSuccess("Transaction deleted successfully.");
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to delete transaction."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Available categories for filtering
  const allCategories = [
    ...new Set([
      ...categories.income,
      ...categories.expense,
      ...transactions.map((item) => item.category)
    ])
  ].sort();

  // Search and filter transactions
  const filteredTransactions = transactions
    .filter((item) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.description || "")
          .toLowerCase()
          .includes(query);

      const matchesType =
        typeFilter === "all" ||
        item.type === typeFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        item.category === categoryFilter;

      const matchesMonth =
        !monthFilter ||
        item.date.slice(0, 7) === monthFilter;

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesMonth
      );
    })
    .sort(
      (a, b) =>
        new Date(b.date) - new Date(a.date) ||
        new Date(b.createdAt) - new Date(a.createdAt)
    );

  // Calculate filtered income and expenses
  const filteredIncome = filteredTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const filteredExpenses = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setMonthFilter("");
  };

  // Export filtered transactions to CSV
  const exportCSV = () => {
    if (filteredTransactions.length === 0) {
      setError("No transactions available to export.");
      return;
    }

    // Escape CSV values and prevent formula injection
    const escapeCSV = (value) => {
      let text = String(value ?? "");

      if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const headers = [
      "Title",
      "Amount (INR)",
      "Type",
      "Category",
      "Date",
      "Description"
    ];

    const rows = filteredTransactions.map((item) => [
      item.title,
      item.amount,
      item.type,
      item.category,
      item.date.slice(0, 10),
      item.description || ""
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `transactions-${getToday()}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setError("");
    setSuccess("Transactions exported successfully.");
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <LoaderCircle size={40} className="spinner" />
        <p>Loading transactions...</p>
      </div>
    );
  }

  return (
    <main className="page-container">

      {/* Page header */}
      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p>Manage and track your income and expenses.</p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={exportCSV}
            disabled={filteredTransactions.length === 0}
          >
            <Download size={18} />
            Export CSV
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={openAddForm}
            disabled={submitting}
          >
            <Plus size={20} />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="error-message" role="alert">
          <AlertCircle size={19} />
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
          <CheckCircle size={19} />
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

      {/* Add and edit transaction form */}
      {showForm && (
        <div className="panel transaction-form-panel">
          <div className="panel-header">
            <h2>
              {editingId
                ? "Edit Transaction"
                : "Add New Transaction"}
            </h2>

            <button
              type="button"
              className="icon-btn"
              onClick={closeForm}
              disabled={submitting}
              aria-label="Close form"
            >
              <X size={23} />
            </button>
          </div>

          <form
            className="transaction-form"
            onSubmit={handleSubmit}
          >
            <div className="form-grid">

              <div className="form-group">
                <label htmlFor="title">Title</label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  placeholder="Example: Monthly salary"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="amount">Amount (₹)</label>

                <input
                  id="amount"
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter amount"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="type">Transaction Type</label>

                <select
                  id="type"
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="category">Category</label>

                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  {[
                    ...new Set([
                      ...categories[form.type],
                      form.category
                    ])
                  ].map((category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="date">Date</label>

                <input
                  id="date"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="description">
                  Description (Optional)
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  placeholder="Enter additional details"
                  value={form.description}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={closeForm}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-btn"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="spinner"
                    />
                    Saving...
                  </>
                ) : editingId ? (
                  "Update Transaction"
                ) : (
                  "Save Transaction"
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter controls */}
      <div className="panel">
        <div className="panel-header">
          <h2>Search and Filter</h2>

          <button
            type="button"
            className="secondary-btn"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>

        <div className="filters-grid">

          <div className="form-group">
            <label htmlFor="search">Search</label>

            <div className="input-wrapper">
              <Search size={19} className="input-icon" />

              <input
                id="search"
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="typeFilter">Type</label>

            <select
              id="typeFilter"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value)
              }
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="categoryFilter">Category</label>

            <select
              id="categoryFilter"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value)
              }
            >
              <option value="all">All Categories</option>

              {allCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="monthFilter">Month</label>

            <input
              id="monthFilter"
              type="month"
              value={monthFilter}
              onChange={(e) =>
                setMonthFilter(e.target.value)
              }
            />
          </div>
        </div>
      </div>

      {/* Filtered transaction summary */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-content">
            <p>Filtered Income</p>
            <h2 className="income-text">
              {formatCurrency(filteredIncome)}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-content">
            <p>Filtered Expenses</p>
            <h2 className="expense-text">
              {formatCurrency(filteredExpenses)}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-content">
            <p>Transactions Found</p>
            <h2>{filteredTransactions.length}</h2>
          </div>
        </div>
      </div>

      {/* Transaction table */}
      <div className="panel">
        <div className="panel-header">
          <h2>Transaction History</h2>

          <span className="record-count">
            {filteredTransactions.length} records
          </span>
        </div>

        {filteredTransactions.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((item) => (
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

                    <td>{item.description || "—"}</td>

                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-btn edit-btn"
                          onClick={() => openEditForm(item)}
                          disabled={
                            submitting || deletingId !== null
                          }
                          title="Edit transaction"
                          aria-label="Edit transaction"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          type="button"
                          className="icon-btn delete-btn"
                          onClick={() => handleDelete(item._id)}
                          disabled={
                            submitting || deletingId !== null
                          }
                          title="Delete transaction"
                          aria-label="Delete transaction"
                        >
                          {deletingId === item._id ? (
                            <LoaderCircle
                              size={18}
                              className="spinner"
                            />
                          ) : (
                            <Trash2 size={18} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <Wallet size={48} />

            <h3>No transactions found</h3>

            <p>
              Add a transaction or change your filters.
            </p>

            <button
              type="button"
              className="primary-btn"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add Transaction
            </button>

            {error && (
              <button
                type="button"
                className="secondary-btn"
                onClick={fetchTransactions}
              >
                Retry Loading
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default Transactions;
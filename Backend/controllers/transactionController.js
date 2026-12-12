import Transaction from "../models/Transaction.js";

// Extract allowed transaction fields
const transactionData = (body) => ({
  title: body.title,
  amount: body.amount,
  type: body.type,
  category: body.category,
  date: body.date,
  description: body.description
});

// Get all transactions of the logged-in user
export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      userId: req.user._id
    }).sort({ date: -1, createdAt: -1 });

    res.json(transactions);
  } catch {
    res.status(500).json({
      message: "Unable to fetch transactions"
    });
  }
};

// Add a new transaction
export const addTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.create({
      ...transactionData(req.body),
      userId: req.user._id
    });

    res.status(201).json(transaction);
  } catch {
    res.status(400).json({
      message: "Invalid transaction details"
    });
  }
};

// Update an existing transaction
export const updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      transactionData(req.body),
      {
        new: true,
        runValidators: true
      }
    );

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found"
      });
    }

    res.json(transaction);
  } catch {
    res.status(400).json({
      message: "Unable to update transaction"
    });
  }
};

// Delete a transaction
export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found"
      });
    }

    res.json({
      message: "Transaction deleted successfully"
    });
  } catch {
    res.status(400).json({
      message: "Unable to delete transaction"
    });
  }
};
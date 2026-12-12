import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction
} from "../controllers/transactionController.js";

const router = express.Router();

// Protect all transaction routes using JWT
router.use(protect);

// Get all transactions
router.get("/", getTransactions);

// Add a new transaction
router.post("/", addTransaction);

// Update an existing transaction
router.put("/:id", updateTransaction);

// Delete a transaction
router.delete("/:id", deleteTransaction);

export default router;
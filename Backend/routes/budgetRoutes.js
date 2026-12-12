import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getBudgets,
  setBudget
} from "../controllers/budgetController.js";

const router = express.Router();

// Protect all budget routes using JWT
router.use(protect);

// Get all monthly budgets
router.get("/", getBudgets);

// Create or update a monthly budget
router.post("/", setBudget);

export default router;
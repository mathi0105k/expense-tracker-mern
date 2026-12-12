import express from "express";

import {
  register,
  login,
  getProfile
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Register a new user
router.post("/register", register);

// Login an existing user
router.post("/login", login);

// Get authenticated user profile
router.get("/profile", protect, getProfile);

export default router;
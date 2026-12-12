import Budget from "../models/Budget.js";

// Get all budgets of the logged-in user
export const getBudgets = async (req, res) => {
  try {
    const budgets = await Budget.find({
      userId: req.user._id
    }).sort({ month: -1 });

    res.json(budgets);
  } catch {
    res.status(500).json({
      message: "Unable to fetch budgets"
    });
  }
};

// Create or update a monthly budget
export const setBudget = async (req, res) => {
  try {
    const { month, amount } = req.body;

    if (
      typeof month !== "string" ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) < 1
    ) {
      return res.status(400).json({
        message: "Enter a valid month and budget amount"
      });
    }

    const budget = await Budget.findOneAndUpdate(
      {
        userId: req.user._id,
        month
      },
      {
        $set: {
          amount: Number(amount)
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    res.json(budget);
  } catch {
    res.status(400).json({
      message: "Unable to save budget"
    });
  }
};
import { Router } from "express";
import User from "../models/User.js";
import auth from "../middleware/auth.js";

const router = Router();
router.use(auth);

router.get("/", async (req, res) => {
  res.json({ monthlyBudget: req.user.monthlyBudget });
});

router.put("/", async (req, res, next) => {
  try {
    const budget = Number(req.body.monthlyBudget);
    if (!Number.isFinite(budget) || budget < 0)
      return res.status(400).json({ message: "Budget must be a non-negative number" });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { monthlyBudget: budget },
      { new: true }
    ).select("-password");

    res.json({ monthlyBudget: user.monthlyBudget });
  } catch (e) { next(e); }
});

export default router;

import { Router } from "express";
import Transaction from "../models/Transaction.js";
import auth from "../middleware/auth.js";

const router = Router();
router.use(auth);

router.get("/", async (req, res, next) => {
  try {
    const { type, category, search, month } = req.query;
    const filter = { user: req.user._id };
    if (type && ["income", "expense"].includes(type)) filter.type = type;
    if (category) filter.category = category;
    if (search) filter.title = { $regex: search, $options: "i" };

    if (month) {
      const [year, m] = month.split("-").map(Number);
      if (year && m) {
        filter.date = {
          $gte: new Date(year, m - 1, 1),
          $lt: new Date(year, m, 1)
        };
      }
    }

    const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
    res.json({ transactions });
  } catch (e) { next(e); }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, amount, type, category, date } = req.body;
    if (!title || amount === undefined || !type)
      return res.status(400).json({ message: "Title, amount and type are required" });

    const transaction = await Transaction.create({
      user: req.user._id, title, amount: Number(amount), type,
      category: category || "Other", date: date || new Date()
    });
    res.status(201).json({ transaction });
  } catch (e) { next(e); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!transaction) return res.status(404).json({ message: "Transaction not found" });
    res.json({ transaction });
  } catch (e) { next(e); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Transaction.findOneAndDelete({
      _id: req.params.id, user: req.user._id
    });
    if (!deleted) return res.status(404).json({ message: "Transaction not found" });
    res.json({ message: "Transaction deleted" });
  } catch (e) { next(e); }
});

export default router;

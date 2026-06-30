import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';
import { createAuditLog } from '../utils/auditLogger.js';

export const getExpenses = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const query = {};

    if (req.user.role === 'employee') {
      query.submittedBy = req.user._id;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) query.status = status;

    const skip = (page - 1) * limit;
    const total = await Expense.countDocuments(query);
    const expenses = await Expense.find(query)
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ expenses, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id).populate('submittedBy', 'name email');
    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    if (req.user.role === 'employee' && expense.submittedBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createExpense = async (req, res) => {
  try {
    const { title, category, amount, date } = req.body;
    if (!title || !category || !amount || !date) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const expenseData = {
      title,
      category,
      amount: Number(amount),
      date,
      submittedBy: req.user._id,
      submittedByName: req.user.name,
    };

    if (req.file) {
      expenseData.receiptImage = `/uploads/${req.file.filename}`;
    }

    const expense = await Expense.create(expenseData);
    await createAuditLog(req.user._id, req.user.name, `Expense Submitted: ${title}`);
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    if (req.user.role === 'employee') {
      if (expense.submittedBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
      if (expense.status !== 'Pending') {
        return res.status(400).json({ message: 'Cannot edit processed expense' });
      }
    }

    const { title, category, amount, date } = req.body;
    if (title) expense.title = title;
    if (category) expense.category = category;
    if (amount) expense.amount = Number(amount);
    if (date) expense.date = date;
    if (req.file) expense.receiptImage = `/uploads/${req.file.filename}`;

    const updated = await expense.save();
    await createAuditLog(req.user._id, req.user.name, `Expense Updated: ${updated.title}`);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    if (req.user.role === 'employee' && expense.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await createAuditLog(req.user._id, req.user.name, `Expense Deleted: ${expense.title}`);
    await expense.deleteOne();
    res.json({ message: 'Expense removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const approveExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    expense.status = 'Approved';
    expense.approvedBy = req.user._id;
    const updated = await expense.save();

    await createAuditLog(req.user._id, req.user.name, `Expense Approved: ${expense.title}`);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rejectExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    expense.status = 'Rejected';
    expense.approvedBy = req.user._id;
    const updated = await expense.save();

    await createAuditLog(req.user._id, req.user.name, `Expense Rejected: ${expense.title}`);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

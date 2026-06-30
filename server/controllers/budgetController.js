import Budget from '../models/Budget.js';
import { createAuditLog } from '../utils/auditLogger.js';

export const getBudgets = async (req, res) => {
  try {
    const { department, page = 1, limit = 10 } = req.query;
    const query = {};
    if (department) query.department = department;

    const skip = (page - 1) * limit;
    const total = await Budget.countDocuments(query);
    const budgets = await Budget.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));

    res.json({ budgets, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createBudget = async (req, res) => {
  try {
    const { department, allocatedBudget, usedBudget } = req.body;
    if (!department || allocatedBudget === undefined) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const budget = await Budget.create({
      department,
      allocatedBudget: Number(allocatedBudget),
      usedBudget: Number(usedBudget) || 0,
      remainingBudget: Number(allocatedBudget) - (Number(usedBudget) || 0),
    });

    await createAuditLog(req.user._id, req.user.name, `Budget Created for ${department}`);
    res.status(201).json(budget);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Budget for this department already exists' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const updateBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(404).json({ message: 'Budget not found' });

    const { department, allocatedBudget, usedBudget } = req.body;
    if (department) budget.department = department;
    if (allocatedBudget !== undefined) budget.allocatedBudget = Number(allocatedBudget);
    if (usedBudget !== undefined) budget.usedBudget = Number(usedBudget);
    budget.remainingBudget = budget.allocatedBudget - budget.usedBudget;

    const updated = await budget.save();
    await createAuditLog(req.user._id, req.user.name, `Budget Updated for ${updated.department}`);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(404).json({ message: 'Budget not found' });

    await createAuditLog(req.user._id, req.user.name, `Budget Deleted for ${budget.department}`);
    await budget.deleteOne();
    res.json({ message: 'Budget removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

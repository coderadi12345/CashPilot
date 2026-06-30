import Payroll from '../models/Payroll.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import { createAuditLog } from '../utils/auditLogger.js';

export const getPayrolls = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const query = {};

    if (req.user.role === 'employee' && req.user.employeeId) {
      query.employee = req.user.employeeId;
    }

    const skip = (page - 1) * limit;
    const total = await Payroll.countDocuments(query);
    const payrolls = await Payroll.find(query)
      .populate('employee', 'name email department')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ payrolls, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id).populate('employee', 'name email department');
    if (!payroll) return res.status(404).json({ message: 'Payroll not found' });

    if (req.user.role === 'employee' && req.user.employeeId) {
      if (payroll.employee._id.toString() !== req.user.employeeId.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    res.json(payroll);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPayroll = async (req, res) => {
  try {
    const { employeeId, month, basicSalary, bonus, deduction } = req.body;

    if (!employeeId || !month || basicSalary === undefined) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const employee = await Employee.findById(employeeId);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const bonusAmt = Number(bonus) || 0;
    const deductAmt = Number(deduction) || 0;
    const netSalary = Number(basicSalary) + bonusAmt - deductAmt;

    const payroll = await Payroll.create({
      employee: employeeId,
      employeeName: employee.name,
      month,
      basicSalary: Number(basicSalary),
      bonus: bonusAmt,
      deduction: deductAmt,
      netSalary,
      generatedBy: req.user._id,
    });

    await createAuditLog(req.user._id, req.user.name, `Payroll Generated for ${employee.name} - ${month}`);
    res.status(201).json(payroll);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id);
    if (!payroll) return res.status(404).json({ message: 'Payroll not found' });

    await createAuditLog(req.user._id, req.user.name, `Payroll Deleted for ${payroll.employeeName}`);
    await payroll.deleteOne();
    res.json({ message: 'Payroll removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

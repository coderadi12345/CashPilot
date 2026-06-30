import Employee from '../models/Employee.js';
import User from '../models/User.js';
import { createAuditLog } from '../utils/auditLogger.js';

export const getEmployees = async (req, res) => {
  try {
    const { search, department, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { position: { $regex: search, $options: 'i' } },
      ];
    }
    if (department) query.department = department;

    const skip = (page - 1) * limit;
    const total = await Employee.countDocuments(query);
    const employees = await Employee.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      employees,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createEmployee = async (req, res) => {
  try {
    const { name, email, department, position, salary } = req.body;

    if (!name || !email || !department || !position || salary === undefined) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const exists = await Employee.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Employee with this email already exists' });

    const employee = await Employee.create({ name, email, department, position, salary });
    await createAuditLog(req.user._id, req.user.name, `Employee Created: ${name}`);
    res.status(201).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const { name, email, department, position, salary } = req.body;
    employee.name = name || employee.name;
    employee.email = email || employee.email;
    employee.department = department || employee.department;
    employee.position = position || employee.position;
    if (salary !== undefined) employee.salary = salary;

    const updated = await employee.save();
    await createAuditLog(req.user._id, req.user.name, `Employee Updated: ${updated.name}`);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    await createAuditLog(req.user._id, req.user.name, `Employee Deleted: ${employee.name}`);
    await employee.deleteOne();
    res.json({ message: 'Employee removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDepartments = async (req, res) => {
  try {
    const departments = await Employee.distinct('department');
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

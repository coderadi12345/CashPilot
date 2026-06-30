import Customer from '../models/Customer.js';
import { createAuditLog } from '../utils/auditLogger.js';

export const getCustomers = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (page - 1) * limit;
    const total = await Customer.countDocuments(query);
    const customers = await Customer.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));

    res.json({ customers, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createCustomer = async (req, res) => {
  try {
    const { customerName, invoiceNumber, amount, paymentDate, status } = req.body;
    if (!customerName || !invoiceNumber || !amount || !paymentDate) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const customer = await Customer.create({ customerName, invoiceNumber, amount, paymentDate, status });
    await createAuditLog(req.user._id, req.user.name, `Customer Payment Created: ${customerName}`);
    res.status(201).json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const { customerName, invoiceNumber, amount, paymentDate, status } = req.body;
    if (customerName) customer.customerName = customerName;
    if (invoiceNumber) customer.invoiceNumber = invoiceNumber;
    if (amount) customer.amount = amount;
    if (paymentDate) customer.paymentDate = paymentDate;
    if (status) customer.status = status;

    const updated = await customer.save();
    await createAuditLog(req.user._id, req.user.name, `Customer Payment Updated: ${updated.customerName}`);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    await createAuditLog(req.user._id, req.user.name, `Customer Payment Deleted: ${customer.customerName}`);
    await customer.deleteOne();
    res.json({ message: 'Customer payment removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

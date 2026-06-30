import Vendor from '../models/Vendor.js';
import { createAuditLog } from '../utils/auditLogger.js';

export const getVendors = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (page - 1) * limit;
    const total = await Vendor.countDocuments(query);
    const vendors = await Vendor.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));

    res.json({ vendors, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    res.json(vendor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createVendor = async (req, res) => {
  try {
    const { vendorName, invoiceNumber, amount, dueDate, status } = req.body;
    if (!vendorName || !invoiceNumber || !amount || !dueDate) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const vendor = await Vendor.create({ vendorName, invoiceNumber, amount, dueDate, status });
    await createAuditLog(req.user._id, req.user.name, `Vendor Payment Created: ${vendorName}`);
    res.status(201).json(vendor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const { vendorName, invoiceNumber, amount, dueDate, status } = req.body;
    if (vendorName) vendor.vendorName = vendorName;
    if (invoiceNumber) vendor.invoiceNumber = invoiceNumber;
    if (amount) vendor.amount = amount;
    if (dueDate) vendor.dueDate = dueDate;
    if (status) vendor.status = status;

    const updated = await vendor.save();
    await createAuditLog(req.user._id, req.user.name, `Vendor Payment Updated: ${updated.vendorName}`);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    await createAuditLog(req.user._id, req.user.name, `Vendor Payment Deleted: ${vendor.vendorName}`);
    await vendor.deleteOne();
    res.json({ message: 'Vendor payment removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

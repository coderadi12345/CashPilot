import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Expense from '../models/Expense.js';
import Vendor from '../models/Vendor.js';
import Customer from '../models/Customer.js';
import Budget from '../models/Budget.js';
import Payroll from '../models/Payroll.js';
import AuditLog from '../models/AuditLog.js';

dotenv.config();

const clearDatabase = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany(),
    Employee.deleteMany(),
    Expense.deleteMany(),
    Vendor.deleteMany(),
    Customer.deleteMany(),
    Budget.deleteMany(),
    Payroll.deleteMany(),
    AuditLog.deleteMany(),
  ]);

  console.log('Database cleared. Register at http://localhost:5173/register to get started.');
  process.exit(0);
};

clearDatabase().catch((err) => {
  console.error(err);
  process.exit(1);
});

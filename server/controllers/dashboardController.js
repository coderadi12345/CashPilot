import Customer from '../models/Customer.js';
import Expense from '../models/Expense.js';
import Employee from '../models/Employee.js';
import Budget from '../models/Budget.js';
import Payroll from '../models/Payroll.js';
import Vendor from '../models/Vendor.js';

export const getDashboardStats = async (req, res) => {
  try {
    const [customers, expenses, employees, budgets, payrolls, vendors, recentExpenses, recentPayrolls, pendingExpenses] =
      await Promise.all([
        Customer.find({ status: 'Paid' }),
        Expense.find({ status: 'Approved' }),
        Employee.countDocuments(),
        Budget.find(),
        Payroll.find().sort({ createdAt: -1 }).limit(5),
        Vendor.find(),
        Expense.find().sort({ createdAt: -1 }).limit(5),
        Payroll.find().sort({ createdAt: -1 }).limit(5),
        Expense.find({ status: 'Pending' }).sort({ createdAt: -1 }).limit(5),
      ]);

    const totalRevenue = customers.reduce((sum, c) => sum + c.amount, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalEmployees = employees;
    const totalAllocated = budgets.reduce((sum, b) => sum + b.allocatedBudget, 0);
    const totalUsed = budgets.reduce((sum, b) => sum + b.usedBudget, 0);
    const remainingBudget = totalAllocated - totalUsed;

    const monthlyRevenue = getMonthlyData(customers, 'paymentDate', 'amount');
    const monthlyExpenses = getMonthlyData(expenses, 'date', 'amount');

    const categoryMap = {};
    expenses.forEach((e) => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
    });
    const expenseCategories = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

    res.json({
      totalRevenue,
      totalExpenses,
      totalEmployees,
      remainingBudget,
      monthlyRevenue,
      monthlyExpenses,
      expenseCategories,
      recentExpenses,
      recentPayrolls,
      pendingApprovals: pendingExpenses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getReports = async (req, res) => {
  try {
    const [customers, expenses, budgets, payrolls] = await Promise.all([
      Customer.find({ status: 'Paid' }),
      Expense.find({ status: 'Approved' }),
      Budget.find(),
      Payroll.find(),
    ]);

    const totalRevenue = customers.reduce((sum, c) => sum + c.amount, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalRevenue - totalExpenses;

    const totalAllocated = budgets.reduce((sum, b) => sum + b.allocatedBudget, 0);
    const totalUsed = budgets.reduce((sum, b) => sum + b.usedBudget, 0);
    const budgetUtilization = totalAllocated > 0 ? ((totalUsed / totalAllocated) * 100).toFixed(1) : 0;

    const monthlyRevenue = getMonthlyData(customers, 'paymentDate', 'amount');
    const monthlyExpenses = getMonthlyData(expenses, 'date', 'amount');
    const monthlyProfit = monthlyRevenue.map((rev, i) => ({
      month: rev.month,
      profit: rev.amount - (monthlyExpenses[i]?.amount || 0),
    }));

    const categoryMap = {};
    expenses.forEach((e) => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
    });
    const expenseByCategory = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

    const departmentBudgets = budgets.map((b) => ({
      department: b.department,
      allocated: b.allocatedBudget,
      used: b.usedBudget,
      remaining: b.remainingBudget,
    }));

    const payrollByMonth = {};
    payrolls.forEach((p) => {
      payrollByMonth[p.month] = (payrollByMonth[p.month] || 0) + p.netSalary;
    });
    const payrollTrend = Object.entries(payrollByMonth).map(([month, amount]) => ({ month, amount }));

    res.json({
      totalRevenue,
      totalExpenses,
      netProfit,
      budgetUtilization,
      monthlyRevenue,
      monthlyExpenses,
      monthlyProfit,
      expenseByCategory,
      departmentBudgets,
      payrollTrend,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

function getMonthlyData(items, dateField, amountField) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const data = months.map((month) => ({ month, amount: 0 }));

  items.forEach((item) => {
    const date = new Date(item[dateField]);
    const monthIndex = date.getMonth();
    data[monthIndex].amount += item[amountField];
  });

  return data;
}

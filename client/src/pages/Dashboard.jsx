import { useState, useEffect } from 'react';
import { DollarSign, TrendingDown, Users, PiggyBank } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api from '../services/api';
import DashboardCard from '../components/DashboardCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';
import { formatCurrency, formatDate } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#2563EB', '#16A34A', '#F59E0B', '#DC2626', '#8B5CF6', '#EC4899'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/dashboard/stats');
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <Spinner />;

  const expenseColumns = [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category' },
    { key: 'amount', label: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
  ];

  const payrollColumns = [
    { key: 'employeeName', label: 'Employee' },
    { key: 'month', label: 'Month' },
    { key: 'netSalary', label: 'Net Salary', render: (r) => formatCurrency(r.netSalary) },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard title="Total Revenue" value={formatCurrency(stats?.totalRevenue)} icon={DollarSign} color="success" />
        <DashboardCard title="Total Expenses" value={formatCurrency(stats?.totalExpenses)} icon={TrendingDown} color="danger" />
        <DashboardCard title="Total Employees" value={stats?.totalEmployees || 0} icon={Users} color="primary" />
        <DashboardCard title="Remaining Budget" value={formatCurrency(stats?.remainingBudget)} icon={PiggyBank} color="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-base font-semibold mb-4">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats?.monthlyRevenue || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="amount" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-base font-semibold mb-4">Monthly Expenses</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats?.monthlyExpenses || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="amount" fill="#DC2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {stats?.expenseCategories?.length > 0 && (
        <div className="card">
          <h3 className="text-base font-semibold mb-4">Expense Categories</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats.expenseCategories}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {stats.expenseCategories.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-base font-semibold mb-4">Latest Expenses</h3>
          <DataTable columns={expenseColumns} data={stats?.recentExpenses || []} />
        </div>

        {isAdmin && (
          <div className="card">
            <h3 className="text-base font-semibold mb-4">Pending Approvals</h3>
            <DataTable columns={expenseColumns} data={stats?.pendingApprovals || []} emptyMessage="No pending approvals" />
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="text-base font-semibold mb-4">Recent Payroll</h3>
        <DataTable columns={payrollColumns} data={stats?.recentPayrolls || []} />
      </div>
    </div>
  );
};

export default Dashboard;

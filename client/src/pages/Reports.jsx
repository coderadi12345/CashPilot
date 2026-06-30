import { useState, useEffect } from 'react';
import { Download, DollarSign, TrendingDown, TrendingUp, PieChart as PieIcon } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';
import api from '../services/api';
import DashboardCard from '../components/DashboardCard';
import Spinner from '../components/Spinner';
import { formatCurrency } from '../utils/helpers';

const COLORS = ['#2563EB', '#16A34A', '#F59E0B', '#DC2626', '#8B5CF6', '#EC4899'];

const Reports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/reports')
      .then(({ data: d }) => setData(d))
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  const exportPDF = () => {
    if (!data) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('CashPilot Financial Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

    autoTable(doc, {
      startY: 38,
      head: [['Metric', 'Value']],
      body: [
        ['Total Revenue', formatCurrency(data.totalRevenue)],
        ['Total Expenses', formatCurrency(data.totalExpenses)],
        ['Net Profit', formatCurrency(data.netProfit)],
        ['Budget Utilization', `${data.budgetUtilization}%`],
      ],
    });

    if (data.departmentBudgets?.length) {
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 10,
        head: [['Department', 'Allocated', 'Used', 'Remaining']],
        body: data.departmentBudgets.map((b) => [
          b.department,
          formatCurrency(b.allocated),
          formatCurrency(b.used),
          formatCurrency(b.remaining),
        ]),
      });
    }

    doc.save('cashpilot-report.pdf');
    toast.success('Report exported to PDF');
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={exportPDF} className="btn-primary flex items-center gap-2">
          <Download size={18} /> Export PDF
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard title="Total Revenue" value={formatCurrency(data?.totalRevenue)} icon={DollarSign} color="success" />
        <DashboardCard title="Total Expenses" value={formatCurrency(data?.totalExpenses)} icon={TrendingDown} color="danger" />
        <DashboardCard title="Net Profit" value={formatCurrency(data?.netProfit)} icon={TrendingUp} color="primary" />
        <DashboardCard title="Budget Utilization" value={`${data?.budgetUtilization}%`} icon={PieIcon} color="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-base font-semibold mb-4">Revenue vs Expenses</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data?.monthlyRevenue?.map((r, i) => ({
              month: r.month,
              revenue: r.amount,
              expenses: data.monthlyExpenses[i]?.amount || 0,
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Legend />
              <Bar dataKey="revenue" fill="#2563EB" name="Revenue" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="#DC2626" name="Expenses" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-base font-semibold mb-4">Expenses by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data?.expenseByCategory || []}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {(data?.expenseByCategory || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="text-base font-semibold mb-4">Monthly Profit Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data?.monthlyProfit || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => formatCurrency(v)} />
            <Line type="monotone" dataKey="profit" stroke="#2563EB" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Reports;

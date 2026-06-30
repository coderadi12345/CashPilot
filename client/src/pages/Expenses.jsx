import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import FormInput, { FormSelect } from '../components/FormInput';
import Spinner from '../components/Spinner';
import { formatCurrency, formatDate, EXPENSE_CATEGORIES } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const Expenses = () => {
  const { isAdmin } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [form, setForm] = useState({ title: '', category: '', amount: '', date: '' });
  const [receipt, setReceipt] = useState(null);

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/expenses', { params: { search, status, page, limit: 10 } });
      setExpenses(data.expenses);
      setPages(data.pages);
    } catch {
      toast.error('Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchExpenses(); }, [search, status, page]);

  const openModal = (exp = null) => {
    if (exp) {
      setEditing(exp);
      setForm({ title: exp.title, category: exp.category, amount: exp.amount, date: exp.date?.split('T')[0] || '' });
    } else {
      setEditing(null);
      setForm({ title: '', category: '', amount: '', date: '' });
    }
    setReceipt(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.category || !form.amount || !form.date) {
      toast.error('Please fill in all required fields');
      return;
    }
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));
    if (receipt) formData.append('receiptImage', receipt);

    try {
      if (editing) {
        await api.put(`/expenses/${editing._id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Expense updated');
      } else {
        await api.post('/expenses', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Expense submitted');
      }
      setModalOpen(false);
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      toast.success('Expense deleted');
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/expenses/${id}/approve`);
      toast.success('Expense approved');
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/expenses/${id}/reject`);
      toast.success('Expense rejected');
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rejection failed');
    }
  };

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category' },
    { key: 'amount', label: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    ...(isAdmin ? [{ key: 'submittedByName', label: 'Submitted By' }] : []),
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1">
          {isAdmin && r.status === 'Pending' && (
            <>
              <button onClick={() => handleApprove(r._id)} className="p-1.5 hover:bg-green-50 rounded-lg text-success" title="Approve">
                <Check size={16} />
              </button>
              <button onClick={() => handleReject(r._id)} className="p-1.5 hover:bg-red-50 rounded-lg text-danger" title="Reject">
                <X size={16} />
              </button>
            </>
          )}
          {(r.status === 'Pending' || isAdmin) && (
            <>
              <button onClick={() => openModal(r)} className="p-1.5 hover:bg-blue-50 rounded-lg text-primary">
                <Pencil size={16} />
              </button>
              <button onClick={() => handleDelete(r._id)} className="p-1.5 hover:bg-red-50 rounded-lg text-danger">
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex gap-3 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input-field pl-10"
              placeholder="Search expenses..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="input-field max-w-[140px]" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Submit Expense
        </button>
      </div>

      <div className="card">
        {loading ? <Spinner /> : (
          <>
            <DataTable columns={columns} data={expenses} />
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Expense' : 'Submit Expense'}>
        <form onSubmit={handleSubmit}>
          <FormInput label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <FormSelect label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="">Select category</option>
            {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </FormSelect>
          <FormInput label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <FormInput label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Receipt Image (optional)</label>
            <input type="file" accept="image/*" onChange={(e) => setReceipt(e.target.files[0])} className="input-field" />
          </div>
          <div className="flex gap-3 justify-end mt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editing ? 'Update' : 'Submit'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Expenses;

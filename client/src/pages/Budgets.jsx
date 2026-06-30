import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import FormInput from '../components/FormInput';
import Spinner from '../components/Spinner';
import { formatCurrency } from '../utils/helpers';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [department, setDepartment] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [form, setForm] = useState({ department: '', allocatedBudget: '', usedBudget: '0' });

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/budgets', { params: { department, page, limit: 10 } });
      setBudgets(data.budgets);
      setPages(data.pages);
    } catch {
      toast.error('Failed to fetch budgets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBudgets(); }, [department, page]);

  const openModal = (b = null) => {
    if (b) {
      setEditing(b);
      setForm({ department: b.department, allocatedBudget: b.allocatedBudget, usedBudget: b.usedBudget });
    } else {
      setEditing(null);
      setForm({ department: '', allocatedBudget: '', usedBudget: '0' });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.department || !form.allocatedBudget) {
      toast.error('Please fill in all required fields');
      return;
    }
    try {
      if (editing) {
        await api.put(`/budgets/${editing._id}`, form);
        toast.success('Budget updated');
      } else {
        await api.post('/budgets', form);
        toast.success('Budget created');
      }
      setModalOpen(false);
      fetchBudgets();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    try {
      await api.delete(`/budgets/${id}`);
      toast.success('Budget deleted');
      fetchBudgets();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const remaining = (Number(form.allocatedBudget) || 0) - (Number(form.usedBudget) || 0);

  const columns = [
    { key: 'department', label: 'Department' },
    { key: 'allocatedBudget', label: 'Allocated', render: (r) => formatCurrency(r.allocatedBudget) },
    { key: 'usedBudget', label: 'Used', render: (r) => formatCurrency(r.usedBudget) },
    {
      key: 'remainingBudget',
      label: 'Remaining',
      render: (r) => (
        <span className={r.remainingBudget < 0 ? 'text-danger font-medium' : 'text-success font-medium'}>
          {formatCurrency(r.remainingBudget)}
        </span>
      ),
    },
    {
      key: 'utilization',
      label: 'Utilization',
      render: (r) => {
        const pct = r.allocatedBudget > 0 ? ((r.usedBudget / r.allocatedBudget) * 100).toFixed(1) : 0;
        return (
          <div className="flex items-center gap-2">
            <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${pct > 90 ? 'bg-danger' : pct > 70 ? 'bg-yellow-500' : 'bg-primary'}`}
                style={{ width: `${Math.min(pct, 100)}%` }}
              />
            </div>
            <span className="text-xs text-gray-500">{pct}%</span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <button onClick={() => openModal(r)} className="p-1.5 hover:bg-blue-50 rounded-lg text-primary">
            <Pencil size={16} />
          </button>
          <button onClick={() => handleDelete(r._id)} className="p-1.5 hover:bg-red-50 rounded-lg text-danger">
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <input
          className="input-field max-w-xs"
          placeholder="Filter by department..."
          value={department}
          onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
        />
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Budget
        </button>
      </div>

      <div className="card">
        {loading ? <Spinner /> : (
          <>
            <DataTable columns={columns} data={budgets} />
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Budget' : 'Add Budget'}>
        <form onSubmit={handleSubmit}>
          <FormInput label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          <FormInput label="Allocated Budget" type="number" value={form.allocatedBudget} onChange={(e) => setForm({ ...form, allocatedBudget: e.target.value })} />
          <FormInput label="Used Budget" type="number" value={form.usedBudget} onChange={(e) => setForm({ ...form, usedBudget: e.target.value })} />
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Remaining Budget</p>
            <p className={`text-lg font-bold ${remaining < 0 ? 'text-danger' : 'text-success'}`}>
              {formatCurrency(remaining)}
            </p>
          </div>
          <div className="flex gap-3 justify-end mt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Budgets;

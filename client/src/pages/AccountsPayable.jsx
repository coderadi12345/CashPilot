import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import FormInput, { FormSelect } from '../components/FormInput';
import Spinner from '../components/Spinner';
import { formatCurrency, formatDate } from '../utils/helpers';

const AccountsPayable = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [form, setForm] = useState({ vendorName: '', invoiceNumber: '', amount: '', dueDate: '', status: 'Pending' });

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/vendors', { params: { status, page, limit: 10 } });
      setVendors(data.vendors);
      setPages(data.pages);
    } catch {
      toast.error('Failed to fetch vendor payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVendors(); }, [status, page]);

  const openModal = (v = null) => {
    if (v) {
      setEditing(v);
      setForm({
        vendorName: v.vendorName,
        invoiceNumber: v.invoiceNumber,
        amount: v.amount,
        dueDate: v.dueDate?.split('T')[0] || '',
        status: v.status,
      });
    } else {
      setEditing(null);
      setForm({ vendorName: '', invoiceNumber: '', amount: '', dueDate: '', status: 'Pending' });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.vendorName || !form.invoiceNumber || !form.amount || !form.dueDate) {
      toast.error('Please fill in all required fields');
      return;
    }
    try {
      if (editing) {
        await api.put(`/vendors/${editing._id}`, form);
        toast.success('Vendor payment updated');
      } else {
        await api.post('/vendors', form);
        toast.success('Vendor payment created');
      }
      setModalOpen(false);
      fetchVendors();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vendor payment?')) return;
    try {
      await api.delete(`/vendors/${id}`);
      toast.success('Vendor payment deleted');
      fetchVendors();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    { key: 'vendorName', label: 'Vendor Name' },
    { key: 'invoiceNumber', label: 'Invoice #' },
    { key: 'amount', label: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'dueDate', label: 'Due Date', render: (r) => formatDate(r.dueDate) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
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
        <select className="input-field max-w-[140px]" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
        </select>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Vendor Payment
        </button>
      </div>

      <div className="card">
        {loading ? <Spinner /> : (
          <>
            <DataTable columns={columns} data={vendors} />
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Vendor Payment' : 'Add Vendor Payment'}>
        <form onSubmit={handleSubmit}>
          <FormInput label="Vendor Name" value={form.vendorName} onChange={(e) => setForm({ ...form, vendorName: e.target.value })} />
          <FormInput label="Invoice Number" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} />
          <FormInput label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <FormInput label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <FormSelect label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
          </FormSelect>
          <div className="flex gap-3 justify-end mt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AccountsPayable;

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

const AccountsReceivable = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [form, setForm] = useState({ customerName: '', invoiceNumber: '', amount: '', paymentDate: '', status: 'Pending' });

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/customers', { params: { status, page, limit: 10 } });
      setCustomers(data.customers);
      setPages(data.pages);
    } catch {
      toast.error('Failed to fetch customer payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomers(); }, [status, page]);

  const openModal = (c = null) => {
    if (c) {
      setEditing(c);
      setForm({
        customerName: c.customerName,
        invoiceNumber: c.invoiceNumber,
        amount: c.amount,
        paymentDate: c.paymentDate?.split('T')[0] || '',
        status: c.status,
      });
    } else {
      setEditing(null);
      setForm({ customerName: '', invoiceNumber: '', amount: '', paymentDate: '', status: 'Pending' });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName || !form.invoiceNumber || !form.amount || !form.paymentDate) {
      toast.error('Please fill in all required fields');
      return;
    }
    try {
      if (editing) {
        await api.put(`/customers/${editing._id}`, form);
        toast.success('Customer payment updated');
      } else {
        await api.post('/customers', form);
        toast.success('Customer payment created');
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer payment?')) return;
    try {
      await api.delete(`/customers/${id}`);
      toast.success('Customer payment deleted');
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    { key: 'customerName', label: 'Customer Name' },
    { key: 'invoiceNumber', label: 'Invoice #' },
    { key: 'amount', label: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'paymentDate', label: 'Payment Date', render: (r) => formatDate(r.paymentDate) },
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
          <Plus size={18} /> Add Customer Payment
        </button>
      </div>

      <div className="card">
        {loading ? <Spinner /> : (
          <>
            <DataTable columns={columns} data={customers} />
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Customer Payment' : 'Add Customer Payment'}>
        <form onSubmit={handleSubmit}>
          <FormInput label="Customer Name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
          <FormInput label="Invoice Number" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} />
          <FormInput label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <FormInput label="Payment Date" type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} />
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

export default AccountsReceivable;

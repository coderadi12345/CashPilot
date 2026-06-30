import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import FormInput, { FormSelect } from '../components/FormInput';
import Spinner from '../components/Spinner';
import { formatCurrency, MONTHS } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const Payroll = () => {
  const { isAdmin } = useAuth();
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [form, setForm] = useState({ employeeId: '', month: '', basicSalary: '', bonus: '0', deduction: '0' });

  const fetchPayrolls = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/payrolls', { params: { page, limit: 10 } });
      setPayrolls(data.payrolls);
      setPages(data.pages);
    } catch {
      toast.error('Failed to fetch payrolls');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayrolls();
    if (isAdmin) {
      api.get('/employees', { params: { limit: 100 } }).then(({ data }) => setEmployees(data.employees)).catch(() => {});
    }
  }, [page, isAdmin]);

  const openModal = () => {
    setForm({ employeeId: '', month: '', basicSalary: '', bonus: '0', deduction: '0' });
    setModalOpen(true);
  };

  const handleEmployeeChange = (employeeId) => {
    const emp = employees.find((e) => e._id === employeeId);
    setForm({
      ...form,
      employeeId,
      basicSalary: emp ? emp.salary : '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.employeeId || !form.month || !form.basicSalary) {
      toast.error('Please fill in all required fields');
      return;
    }
    try {
      await api.post('/payrolls', form);
      toast.success('Payroll generated');
      setModalOpen(false);
      fetchPayrolls();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this payroll record?')) return;
    try {
      await api.delete(`/payrolls/${id}`);
      toast.success('Payroll deleted');
      fetchPayrolls();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const netSalary = (Number(form.basicSalary) || 0) + (Number(form.bonus) || 0) - (Number(form.deduction) || 0);

  const columns = [
    { key: 'employeeName', label: 'Employee' },
    { key: 'month', label: 'Month' },
    { key: 'basicSalary', label: 'Basic Salary', render: (r) => formatCurrency(r.basicSalary) },
    { key: 'bonus', label: 'Bonus', render: (r) => formatCurrency(r.bonus) },
    { key: 'deduction', label: 'Deduction', render: (r) => formatCurrency(r.deduction) },
    { key: 'netSalary', label: 'Net Salary', render: (r) => formatCurrency(r.netSalary) },
    ...(isAdmin
      ? [{
          key: 'actions',
          label: 'Actions',
          render: (r) => (
            <button onClick={() => handleDelete(r._id)} className="p-1.5 hover:bg-red-50 rounded-lg text-danger">
              <Trash2 size={16} />
            </button>
          ),
        }]
      : []),
  ];

  return (
    <div>
      {isAdmin && (
        <div className="flex justify-end mb-6">
          <button onClick={openModal} className="btn-primary flex items-center gap-2">
            <Plus size={18} /> Generate Payroll
          </button>
        </div>
      )}

      <div className="card">
        {loading ? <Spinner /> : (
          <>
            <DataTable columns={columns} data={payrolls} />
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Generate Payroll">
        <form onSubmit={handleSubmit}>
          <FormSelect label="Employee" value={form.employeeId} onChange={(e) => handleEmployeeChange(e.target.value)}>
            <option value="">Select employee</option>
            {employees.map((e) => (
              <option key={e._id} value={e._id}>{e.name} - {e.department}</option>
            ))}
          </FormSelect>
          <FormSelect label="Month" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })}>
            <option value="">Select month</option>
            {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
          </FormSelect>
          <FormInput label="Basic Salary" type="number" value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: e.target.value })} />
          <FormInput label="Bonus" type="number" value={form.bonus} onChange={(e) => setForm({ ...form, bonus: e.target.value })} />
          <FormInput label="Deduction" type="number" value={form.deduction} onChange={(e) => setForm({ ...form, deduction: e.target.value })} />
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Net Salary</p>
            <p className="text-lg font-bold text-primary">{formatCurrency(netSalary)}</p>
          </div>
          <div className="flex gap-3 justify-end mt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Generate</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Payroll;

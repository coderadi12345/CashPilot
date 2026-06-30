import { useState, useEffect } from 'react';
import api from '../services/api';
import DataTable from '../components/DataTable';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import { formatDate } from '../utils/helpers';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/audit-logs', { params: { page, limit: 20 } });
        setLogs(data.logs);
        setPages(data.pages);
      } catch {
        console.error('Failed to fetch audit logs');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, [page]);

  const columns = [
    { key: 'userName', label: 'User' },
    { key: 'action', label: 'Action' },
    { key: 'createdAt', label: 'Date', render: (r) => formatDate(r.createdAt) },
  ];

  return (
    <div className="card">
      <h3 className="text-base font-semibold mb-4">Activity Log</h3>
      {loading ? <Spinner /> : (
        <>
          <DataTable columns={columns} data={logs} emptyMessage="No audit logs found" />
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default AuditLogs;

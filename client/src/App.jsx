import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import MainLayout from './layouts/MainLayout';
import Spinner from './components/Spinner';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Expenses from './pages/Expenses';
import AccountsPayable from './pages/AccountsPayable';
import AccountsReceivable from './pages/AccountsReceivable';
import Payroll from './pages/Payroll';
import Budgets from './pages/Budgets';
import Reports from './pages/Reports';
import AuditLogs from './pages/AuditLogs';
import Profile from './pages/Profile';

const App = () => {
  const { user, loading } = useAuth();

  if (loading) return <Spinner fullScreen />;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      <Route element={<PrivateRoute />}>
        <Route element={<MainLayout title="Dashboard" />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route element={<MainLayout title="Expenses" />}>
          <Route path="/expenses" element={<Expenses />} />
        </Route>
        <Route element={<MainLayout title="Payroll" />}>
          <Route path="/payroll" element={<Payroll />} />
        </Route>
        <Route element={<MainLayout title="Profile" />}>
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route element={<PrivateRoute adminOnly />}>
        <Route element={<MainLayout title="Employees" />}>
          <Route path="/employees" element={<Employees />} />
        </Route>
        <Route element={<MainLayout title="Accounts Payable" />}>
          <Route path="/accounts-payable" element={<AccountsPayable />} />
        </Route>
        <Route element={<MainLayout title="Accounts Receivable" />}>
          <Route path="/accounts-receivable" element={<AccountsReceivable />} />
        </Route>
        <Route element={<MainLayout title="Budget Planning" />}>
          <Route path="/budgets" element={<Budgets />} />
        </Route>
        <Route element={<MainLayout title="Financial Reports" />}>
          <Route path="/reports" element={<Reports />} />
        </Route>
        <Route element={<MainLayout title="Audit Logs" />}>
          <Route path="/audit-logs" element={<AuditLogs />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
    </Routes>
  );
};

export default App;

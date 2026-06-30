import { createContext, useContext, useState, useEffect, useRef } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const initDone = useRef(false);

  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;

    const initAuth = async () => {
      const stored = localStorage.getItem('cashpilot_user');
      if (!stored) {
        setLoading(false);
        return;
      }

      try {
        const parsed = JSON.parse(stored);
        if (!parsed?.token) {
          localStorage.removeItem('cashpilot_user');
          setLoading(false);
          return;
        }

        setUser(parsed);
        const { data } = await api.get('/auth/profile');
        const updated = { ...parsed, ...data, token: parsed.token };
        setUser(updated);
        localStorage.setItem('cashpilot_user', JSON.stringify(updated));
      } catch {
        localStorage.removeItem('cashpilot_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    localStorage.removeItem('cashpilot_user');
    const { data } = await api.post('/auth/login', {
      email: email.toLowerCase().trim(),
      password,
    });
    setUser(data);
    localStorage.setItem('cashpilot_user', JSON.stringify(data));
    return data;
  };

  const register = async (formData) => {
    localStorage.removeItem('cashpilot_user');
    const { data } = await api.post('/auth/register', {
      ...formData,
      email: formData.email.toLowerCase().trim(),
    });
    setUser(data);
    localStorage.setItem('cashpilot_user', JSON.stringify(data));
    return data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('cashpilot_user');
  };

  const updateProfile = async (formData) => {
    const payload = { ...formData };
    if (payload.email) payload.email = payload.email.toLowerCase().trim();
    const { data } = await api.put('/auth/profile', payload);
    setUser(data);
    localStorage.setItem('cashpilot_user', JSON.stringify(data));
    return data;
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

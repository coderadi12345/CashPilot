import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

const isAuthRoute = (url = '') => url.includes('/auth/login') || url.includes('/auth/register');

api.interceptors.request.use((config) => {
  if (!isAuthRoute(config.url)) {
    const user = JSON.parse(localStorage.getItem('cashpilot_user') || 'null');
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    if (status === 401 && !isAuthRoute(url)) {
      localStorage.removeItem('cashpilot_user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

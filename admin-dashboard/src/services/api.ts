import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

const token = localStorage.getItem('admin_token');
if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

api.interceptors.response.use(
  (res) => res.data.data ?? res.data,
  (err) => Promise.reject(err.response?.data ?? err),
);

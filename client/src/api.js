import axios from 'axios';

const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(undefined, (error) => {
  // Expired or invalid token: go back to login
  if (error.response?.status === 401 && localStorage.getItem('token')) {
    localStorage.removeItem('token');
    window.location.reload();
  }
  return Promise.reject(error);
});
export const errorText = (e) => e.response?.data?.message || 'Cannot reach the server';
export const STATUSES = ['Available', 'Assigned', 'Maintenance', 'Retired'];
export default api;

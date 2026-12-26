import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL || '';
const isLocalHostPage =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

// Use Vite dev proxy (/api) when previewing from a phone on the same Wi-Fi
const API_URL =
  import.meta.env.DEV && (!rawApiUrl || (!isLocalHostPage && rawApiUrl.includes('localhost')))
    ? '/api'
    : rawApiUrl || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Attach JWT from localStorage to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nichelink_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global response helper for auth expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('nichelink_token')) {
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem('nichelink_token');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
export { API_URL };

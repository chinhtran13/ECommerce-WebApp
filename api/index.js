import axios from 'axios';
import storage from '../services/localStorage';

const API_URL = process.env.EXPO_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await storage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (error.response?.status === 401) {
      await storage.removeItem('token');
      await storage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default api;
export * from './auth';
export * from './products';
export * from './categories';
export * from './cart';
export * from './orders';
export * from './payment';

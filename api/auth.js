import api from './index';

export const authAPI = {
  register: async (userData) => {
    return await api.post('/auth/register', userData);
  },

  login: async (email, password) => {
    return await api.post('/auth/login', { email, password });
  },

  getMe: async () => {
    return await api.get('/auth/me');
  },

  logout: async () => {
    const storage = (await import('../services/localStorage')).default;
    await storage.removeItem('token');
    await storage.removeItem('user');
  },

  setAuth: async (token, user) => {
    const storage = (await import('../services/localStorage')).default;
    await storage.setItem('token', token);
    await storage.setItem('user', JSON.stringify(user));
  },

  updateProfile: async (userData) => {
    return await api.put('/auth/profile', userData);
  },

  changePassword: async (passwordData) => {
    return await api.put('/auth/password', passwordData);
  }
};

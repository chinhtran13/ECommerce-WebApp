import api from './index';

export const ordersAPI = {
  create: async (orderData) => {
    return await api.post('/orders', orderData);
  },

  getAll: async () => {
    return await api.get('/orders');
  },

  getById: async (orderId) => {
    return await api.get(`/orders/${orderId}`);
  },

  updateStatus: async (orderId, status) => {
    return await api.put(`/orders/${orderId}/status`, { status });
  }
};

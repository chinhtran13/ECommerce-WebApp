import api from './index';

export const paymentAPI = {
  createMoMoPayment: async (orderId) => {
    return await api.post('/payment/momo', { orderId });
  },

  verifyPayment: async (orderId) => {
    return await api.post('/payment/verify', { orderId });
  }
};

import api from './index';

export const productsAPI = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/products?${queryString}`);
  },

  getFeatured: async () => {
    return await api.get('/products/featured');
  },

  getById: async (id) => {
    return await api.get(`/products/${id}`);
  },

  addReview: async (productId, review) => {
    return await api.post(`/products/${productId}/reviews`, review);
  }
};

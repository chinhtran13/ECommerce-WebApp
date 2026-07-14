import api from './index';

export const categoriesAPI = {
  getAll: async () => {
    return await api.get('/categories');
  },

  getById: async (id) => {
    return await api.get(`/categories/${id}`);
  }
};

import api from './index';

export const cartAPI = {
  getCart: async () => {
    try {
      const response = await api.get('/cart');
      return response;
    } catch (error) {
      console.error('Get cart error:', error);
      throw error;
    }
  },

  addToCart: async (productId, quantity = 1) => {
    try {
      const response = await api.post('/cart', { productId, quantity });
      return response;
    } catch (error) {
      console.error('Add to cart error:', error);
      throw error;
    }
  },

  updateQuantity: async (itemId, quantity) => {
    try {
      return await api.put(`/cart/${itemId}`, { quantity });
    } catch (error) {
      console.error('Update quantity error:', error);
      throw error;
    }
  },

  removeItem: async (itemId) => {
    try {
      return await api.delete(`/cart/${itemId}`);
    } catch (error) {
      console.error('Remove item error:', error);
      throw error;
    }
  },

  clearCart: async () => {
    try {
      return await api.delete('/cart');
    } catch (error) {
      console.error('Clear cart error:', error);
      throw error;
    }
  }
};

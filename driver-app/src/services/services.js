import api from './api';

export const authService = {
  register: async (data) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  login: async (data) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },
  toggleOnline: async (isOnline) => {
    const response = await api.put('/auth/toggle-online', { is_online: isOnline });
    return response.data;
  },
};

export const orderService = {
  getAvailableOrders: async () => {
    const response = await api.get('/orders/available');
    return response.data;
  },
  getOrders: async (status) => {
    const params = status ? { status } : {};
    const response = await api.get('/orders', { params });
    return response.data;
  },
  getOrderById: async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },
  acceptOrder: async (id) => {
    const response = await api.post(`/orders/${id}/accept`);
    return response.data;
  },
  startPickup: async (id) => {
    const response = await api.post(`/orders/${id}/start-pickup`);
    return response.data;
  },
  completeDelivery: async (id) => {
    const response = await api.post(`/orders/${id}/complete`);
    return response.data;
  },
  updateOrderStatus: async (id, status) => {
    const response = await api.put(`/orders/${id}`, { status });
    return response.data;
  },
};

export const driverService = {
  getStats: async () => {
    const response = await api.get('/driver/stats');
    return response.data;
  },
  updateLocation: async (latitude, longitude) => {
    const response = await api.put('/driver/location', { latitude, longitude });
    return response.data;
  },
};

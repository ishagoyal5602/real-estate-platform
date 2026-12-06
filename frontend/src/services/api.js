import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('realtyindosys_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const status = error.response?.status;

    if (
      status === 401 &&
      !requestUrl.includes('/auth/login') &&
      !requestUrl.includes('/auth/register')
    ) {
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }

    let message = error.response?.data?.message;
    if (!message) {
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        message =
          'Cannot connect to the backend server. Ensure the Express API is running on port 5000.';
      } else if (error.code === 'ECONNABORTED') {
        message = 'Request timed out while waiting for the server. Please try again.';
      } else {
        message = error.message || 'Unable to connect to the server. Please try again.';
      }
    }

    const enrichedError = new Error(message);
    enrichedError.status = status;
    enrichedError.errors = error.response?.data?.errors;
    return Promise.reject(enrichedError);
  }
);

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
};

export const propertyApi = {
  getAll: (params = {}) => api.get('/properties', { params }).then((r) => r.data),
  getById: (id) => api.get(`/properties/${id}`).then((r) => r.data),
  getMyListings: () => api.get('/properties/my-listings').then((r) => r.data),
  create: (payload) => api.post('/properties', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/properties/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/properties/${id}`).then((r) => r.data),
};

export const favoriteApi = {
  getAll: () => api.get('/favorites').then((r) => r.data),
  toggle: (propertyId) => api.post(`/favorites/${propertyId}`).then((r) => r.data),
};

export const bookingApi = {
  create: (payload) => api.post('/bookings', payload).then((r) => r.data),
  getMy: () => api.get('/bookings/my').then((r) => r.data),
  getAll: () => api.get('/bookings/all').then((r) => r.data),
  updateStatus: (id, status) =>
    api.patch(`/bookings/${id}/status`, { status }).then((r) => r.data),
};

export const inquiryApi = {
  create: (payload) => api.post('/inquiries', payload).then((r) => r.data),
  getAll: () => api.get('/inquiries').then((r) => r.data),
};

export default api;

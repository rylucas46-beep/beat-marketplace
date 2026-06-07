import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const beatsAPI = {
  getAll: (params) => api.get('/beats', { params }),
  getFeatured: () => api.get('/beats/featured'),
  getRecent: () => api.get('/beats/recent'),
  getTop: () => api.get('/beats/top'),
  getById: (id) => api.get(`/beats/${id}`),
  getCategories: () => api.get('/beats/categories'),
  getLicenses: () => api.get('/beats/licenses'),
  create: (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) formData.append(key, value);
    });
    return api.post('/beats', formData);
  },
  update: (id, data) => api.put(`/beats/${id}`, data),
  delete: (id) => api.delete(`/beats/${id}`),
};

export const purchasesAPI = {
  getAll: () => api.get('/purchases'),
  create: (data) => api.post('/purchases', data),
  getDownload: (token) => api.get(`/purchases/download/${token}`),
};

export const favoritesAPI = {
  getAll: () => api.get('/favorites'),
  add: (beatId) => api.post(`/favorites/${beatId}`),
  remove: (beatId) => api.delete(`/favorites/${beatId}`),
};

export const cartAPI = {
  get: () => api.get('/cart'),
  add: (data) => api.post('/cart', data),
  remove: (itemId) => api.delete(`/cart/${itemId}`),
  clear: () => api.delete('/cart'),
};

export const paymentsAPI = {
  createStripeIntent: (data) => api.post('/payments/create-stripe-intent', data),
  createPayPalOrder: (data) => api.post('/payments/create-paypal-order', data),
  createMercadoPagoPreference: (data) => api.post('/payments/create-mercadopago-preference', data),
};

export const reviewsAPI = {
  getByBeat: (beatId) => api.get(`/reviews/${beatId}`),
  create: (data) => api.post('/reviews', data),
};

export const newsletterAPI = {
  subscribe: (email) => api.post('/newsletter/subscribe', { email }),
  unsubscribe: (email) => api.post('/newsletter/unsubscribe', { email }),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: () => api.get('/admin/users'),
  getAllBeats: () => api.get('/admin/all-beats'),
  getPromotions: () => api.get('/admin/promotions'),
  createPromotion: (data) => api.post('/admin/promotions', data),
  deletePromotion: (id) => api.delete(`/admin/promotions/${id}`),
};

export default api;

import axios from 'axios';

// Axios instance
const api = axios.create({
  baseURL: '/api',  // '/api' will be proxied to backend
  timeout: 10000,
  withCredentials: true,
});

// Request interceptor to add JWT token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor for 401
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: data => api.post('/auth/register', data),
  login: data => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  verifyToken: () => api.get('/auth/verify'),
};

// Products API
export const productsAPI = {
  getAll: (filters = {}) => {
    return api.get('/products', { params: filters });
  },
  getById: id => api.get(`/products/${id}`),
  create: data => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: id => api.delete(`/products/${id}`),
};

// Payment API
export const paymentAPI = {
  createPaymentIntent: (orderId, amount) => 
    api.post('/payments/create-intent', { orderId, amount }),
  confirmPayment: (paymentIntentId) => 
    api.post('/payments/confirm', { paymentIntentId }),
  getPaymentStatus: (orderId) => 
    api.get(`/payments/order/${orderId}`),
};

// Orders API
export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  getTracking: (id) => api.get(`/orders/${id}/tracking`),
};

export default api;

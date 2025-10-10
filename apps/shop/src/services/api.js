import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  withCredentials: true,
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});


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


export const authAPI = {
  register: data => api.post('/auth/register', data),
  login: data => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  verify: () => api.get('/auth/verify'),
};

export const productsAPI = {
  getAll: params => api.get('/products', { params }),
  getById: id => api.get(`/products/${id}`),
  create: data => api.post('/products', data),      // admin only
  update: (id, data) => api.put(`/products/${id}`, data), // admin only
  delete: id => api.delete(`/products/${id}`),     // admin only
};


export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: id => api.get(`/users/${id}`),
};


export const generalAPI = {
  getStatus: () => api.get('/status'),
  getHealth: () => api.get('/health', { baseURL: '' }),
  getReady: () => api.get('/ready', { baseURL: '' }),
};

export default api;

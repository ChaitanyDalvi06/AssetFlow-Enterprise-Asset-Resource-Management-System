import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication & Employee Directory APIs
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  getEmployees: (params) => api.get('/auth/employees', { params }),
  promoteUser: (id, data) => api.put(`/auth/promote/${id}`, data),
};

// Dashboard APIs
export const dashboardAPI = {
  getKPIs: () => api.get('/dashboard/kpis'),
  getRecentActivities: (params) => api.get('/dashboard/recent-activities', { params }),
  getDistribution: () => api.get('/dashboard/distribution'),
  getMaintenanceTrends: (params) => api.get('/dashboard/maintenance-trends', { params }),
  getUtilization: () => api.get('/dashboard/utilization'),
};

// Department APIs
export const departmentsAPI = {
  getAll: (params) => api.get('/departments', { params }),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
};

// Asset Categories & Assets APIs
export const assetsAPI = {
  getAll: (params) => api.get('/assets', { params }),
  getById: (id) => api.get(`/assets/${id}`),
  create: (data) => api.post('/assets', data),
  update: (id, data) => api.put(`/assets/${id}`, data),
  delete: (id) => api.delete(`/assets/${id}`),
  getCategories: () => api.get('/assets/categories'),
  createCategory: (data) => api.post('/assets/categories', data),
  updateCategory: (id, data) => api.put(`/assets/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/assets/categories/${id}`),
};

// Allocation & Transfer APIs
export const allocationsAPI = {
  getAll: (params) => api.get('/allocations', { params }),
  allocate: (data) => api.post('/allocations', data),
  returnAsset: (id, data) => api.put(`/allocations/${id}/return`, data),
  getTransfers: (params) => api.get('/allocations/transfers', { params }),
  createTransfer: (data) => api.post('/allocations/transfers', data),
  approveTransfer: (id, data) => api.put(`/allocations/transfers/${id}/approve`, data),
};

// Booking APIs
export const bookingsAPI = {
  getAll: (params) => api.get('/bookings', { params }),
  create: (data) => api.post('/bookings', data),
  cancel: (id, data) => api.put(`/bookings/${id}/cancel`, data),
  getResources: () => api.get('/bookings/resources'),
};

// Service Desk (Maintenance) APIs
export const maintenanceAPI = {
  getAll: (params) => api.get('/maintenance', { params }),
  create: (data) => api.post('/maintenance', data),
  updateStatus: (id, data) => api.put(`/maintenance/${id}/status`, data),
};

// Audit & Compliance APIs
export const auditsAPI = {
  getAll: (params) => api.get('/audits', { params }),
  create: (data) => api.post('/audits', data),
  verify: (id, data) => api.put(`/audits/${id}/verify`, data),
  close: (id) => api.put(`/audits/${id}/close`),
  toggle: (id) => api.put(`/audits/${id}/toggle`),
  getReport: (id) => api.get(`/audits/${id}/report`),
};

// Notification APIs
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

// Reports API
export const reportsAPI = {
  getAnalytics: () => api.get('/reports/analytics'),
};

export default api;

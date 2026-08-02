import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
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
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

// Complaint APIs
export const complaintAPI = {
  getAll: (params) => api.get('/complaints', { params }),
  getById: (id) => api.get(`/complaint/${id}`),
  create: (data) => api.post('/complaint', data),
  update: (id, data) => api.put(`/complaint/${id}`, data),
  delete: (id) => api.delete(`/complaint/${id}`),
  getDashboardStats: () => api.get('/dashboard/stats'),
};

// Upload & AI APIs
export const uploadAPI = {
  uploadFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  extract: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/extract', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const aiAPI = {
  generateSummary: (text) => {
    const formData = new FormData();
    formData.append("text", text);
    return api.post("/summary", formData);
  },

  assessRisk: (text) => {
    const formData = new FormData();
    formData.append("text", text);
    return api.post("/risk", formData);
  },

  checkDuplicate: (text) => {
    const formData = new FormData();
    formData.append("text", text);
    return api.post("/duplicate", formData);
  },

  recommendCAPA: (text) => {
    const formData = new FormData();
    formData.append("text", text);
    return api.post("/capa", formData);
  },
};

export default api;

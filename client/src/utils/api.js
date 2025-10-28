import axios from 'axios';

const API_URL = 'http://localhost:8000/api'; // Update with your backend URL

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (userData) => api.post('/auth/register', userData);

// Complaints API
export const getAllComplaints = () => api.get('/complaints');
export const createComplaint = (data, files) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    formData.append(key, value);
  });
  files.forEach(file => {
    formData.append('media', file);
  });
  return api.post('/complaints', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};
export const upvoteComplaint = (id) => api.put(`/complaints/${id}/upvote`);

// Departments API
export const getAllDepartments = () => api.get('/departments');
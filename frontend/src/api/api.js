import axios from 'axios';

// In development: uses VITE_API_URL from .env (http://localhost:5000/api)
// In production:  uses VITE_API_URL set on Render, OR falls back to the hardcoded Render backend URL
const BASE_URL =
  import.meta.env.VITE_API_URL ||
  'https://grievance-backend-ec9q.onrender.com/api';

const API = axios.create({
  baseURL: BASE_URL,
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally → clear storage and redirect to login
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('student');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────
export const registerAPI = (data) => API.post('/register', data);
export const loginAPI    = (data) => API.post('/login', data);

// ── Grievances ────────────────────────────────────
export const createGrievanceAPI   = (data)  => API.post('/grievances', data);
export const getAllGrievancesAPI   = ()      => API.get('/grievances');
export const getGrievanceByIdAPI  = (id)    => API.get(`/grievances/${id}`);
export const updateGrievanceAPI   = (id, data) => API.put(`/grievances/${id}`, data);
export const deleteGrievanceAPI   = (id)    => API.delete(`/grievances/${id}`);
export const searchGrievancesAPI  = (title) => API.get(`/grievances/search?title=${encodeURIComponent(title)}`);

export default API;

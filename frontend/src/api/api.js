import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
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

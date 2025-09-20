import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance with default config
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: true, // Important for session cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Clear stored user data on auth error
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/register', data),
  
  login: (data: { email: string; password: string }) =>
    api.post('/login', data),
  
  logout: () =>
    api.post('/logout'),
  
  getProfile: () =>
    api.get('/user/profile'),
};

// Cases API
export const casesAPI = {
  submitCase: (data: {
    category: string;
    title: string;
    description: string;
    urgency: string;
    location: string;
  }) => api.post('/submit-case', data),
  
  getUserCases: () =>
    api.get('/user-cases'),
  
  getCaseDetails: (caseId: string) =>
    api.get(`/case/${caseId}`),
  
  getSimilarCases: (data: { description: string; category: string }) =>
    api.post('/similar-cases', data),
};

// Health API
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
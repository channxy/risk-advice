import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any auth tokens here if needed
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
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Query endpoints
export const queryAPI = {
  submit: (queryData) => api.post('/queries/', queryData),
  getAll: () => api.get('/queries/'),
  getById: (id) => api.get(`/queries/${id}`),
  assign: (queryId, advisorId) => api.post(`/queries/${queryId}/assign/${advisorId}`),
};

// Advisor endpoints
export const advisorAPI = {
  getAll: () => api.get('/advisors/'),
  getById: (id) => api.get(`/advisors/${id}`),
};

// Skills endpoints
export const skillsAPI = {
  getAll: () => api.get('/skills/'),
};

// Feedback endpoints
export const feedbackAPI = {
  submit: (feedbackData) => api.post('/feedback/', feedbackData),
};

// Dashboard endpoints
export const dashboardAPI = {
  getData: () => api.get('/dashboard/'),
};

// Workspace endpoints
export const workspaceAPI = {
  getWorkspace: (queryId) => api.get(`/workspace/${queryId}`),
  updateWorkspace: (queryId, updateData) => api.put(`/workspace/${queryId}`, updateData),
};

// WebSocket connection
export const createWebSocket = () => {
  const wsUrl = process.env.REACT_APP_WS_URL || 'ws://localhost:8000/api/v1/ws';
  return new WebSocket(wsUrl);
};

export default api;

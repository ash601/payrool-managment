import axios from 'axios';

// Create axios instance with default config
const resolveDefaultBaseURL = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;

  if (import.meta.env.DEV) {
    // Use Vite's dev proxy when running `npm run dev`
    return '/api';
  }

  if (typeof window !== 'undefined') {
    const { protocol, hostname } = window.location;
    return `${protocol}//${hostname}:5050/api`;
  }

  return 'http://localhost:5050/api';
};

const defaultBaseURL = resolveDefaultBaseURL();

const api = axios.create({
  baseURL: defaultBaseURL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Add request interceptor
api.interceptors.request.use(
  config => {
    console.log('Request:', config.method.toUpperCase(), config.url);
    return config;
  },
  error => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor
api.interceptors.response.use(
  response => {
    console.log('Response:', response.status, response.config.method.toUpperCase(), response.config.url);
    return response;
  },
  error => {
    console.error('Response Error:', error.response?.status, error.config?.method?.toUpperCase(), error.config?.url);
    return Promise.reject(error);
  }
);

// Employee APIs
export const getAllEmployees = async () => {
  const response = await api.get('/employees');
  return response.data;
};

export const getEmployeeById = async (id) => {
  const response = await api.get(`/employees/${id}`);
  return response.data;
};

export const createEmployee = async (employeeData) => {
  const response = await api.post('/employees', employeeData);
  return response.data;
};

export const updateEmployee = async (id, employeeData) => {
  const response = await api.put(`/employees/${id}`, employeeData);
  return response.data;
};

export const deleteEmployee = async (id) => {
  const response = await api.delete(`/employees/${id}`);
  return response.data;
};

// Payroll APIs
export const getAllPayroll = async () => {
  const response = await api.get('/payroll');
  return response.data;
};

export const generatePayroll = async (month, year) => {
  const response = await api.post('/payroll/generate', { month, year });
  return response.data;
};

export const getEmployeePayroll = async (employeeId) => {
  const response = await api.get(`/payroll/employee/${employeeId}`);
  return response.data;
};

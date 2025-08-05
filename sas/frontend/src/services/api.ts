import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { LoginCredentials, RegisterData, AuthResponse, User, DashboardStats, SubscriptionPlan, CreateCheckoutSession, CheckoutSession, SubscriptionStatus, PaymentMethod } from '../types';

const API_URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config: AxiosRequestConfig) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },

  register: async (userData: RegisterData): Promise<User> => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },
};

export const userAPI = {
  getUsers: async (): Promise<User[]> => {
    const response = await api.get('/api/users/');
    return response.data;
  },

  getUser: async (id: number): Promise<User> => {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  },

  updateUser: async (id: number, userData: Partial<User>): Promise<User> => {
    const response = await api.put(`/api/users/${id}`, userData);
    return response.data;
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/api/users/${id}`);
  },
};

export const dashboardAPI = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/api/dashboard/stats');
    return response.data;
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get('/api/dashboard/profile');
    return response.data;
  },
};

export const paymentAPI = {
  getPlans: async (): Promise<SubscriptionPlan[]> => {
    const response = await api.get('/api/payments/plans');
    return response.data;
  },

  createCheckoutSession: async (checkoutData: CreateCheckoutSession): Promise<CheckoutSession> => {
    const response = await api.post('/api/payments/create-checkout-session', checkoutData);
    return response.data;
  },

  getSubscriptionStatus: async (): Promise<SubscriptionStatus> => {
    const response = await api.get('/api/payments/subscription');
    return response.data;
  },

  cancelSubscription: async (): Promise<{ message: string }> => {
    const response = await api.post('/api/payments/cancel-subscription');
    return response.data;
  },

  reactivateSubscription: async (): Promise<{ message: string }> => {
    const response = await api.post('/api/payments/reactivate-subscription');
    return response.data;
  },

  getPaymentMethods: async (): Promise<PaymentMethod[]> => {
    const response = await api.get('/api/payments/payment-methods');
    return response.data;
  },
};

export default api; 
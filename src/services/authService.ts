import api from './api';
import { AuthResponse, User } from '../types';

export const authService = {
  register: async (name: string, email: string, password: string): Promise<User> => {
    const response = await api.post<AuthResponse>('/auth/register', {
      name,
      email,
      password,
    });
    return response.data.user;
  },

  login: async (email: string, password: string): Promise<User> => {
    const response = await api.post<AuthResponse>('/auth/login', {
      email,
      password,
    });
    return response.data.user;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<AuthResponse>('/auth/me');
    return response.data.user;
  },

  googleLogin: (): void => {
    window.location.href = `${api.defaults.baseURL}/auth/google`;
  },
};

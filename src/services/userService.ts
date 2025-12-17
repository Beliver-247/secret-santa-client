import api from './api';
import { User, Wishlist } from '../types';

export const userService = {
  getProfile: async (): Promise<User> => {
    const response = await api.get<{ user: User }>('/users/me');
    return response.data.user;
  },

  updateProfile: async (data: {
    name?: string;
    wishlist?: Wishlist;
  }): Promise<User> => {
    const response = await api.put<{ user: User }>('/users/me', data);
    return response.data.user;
  },
};

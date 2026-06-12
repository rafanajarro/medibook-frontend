import api from './api';
import type { LoginRequest, LoginResponse, RegisterRequest } from '../types';

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<string> => {
    const response = await api.post<string>('/auth/register', data);
    return response.data;
  },
};
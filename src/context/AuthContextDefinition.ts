import { createContext } from 'react';
import type { LoginResponse } from '../types';

export interface AuthContextType {
  usuario: LoginResponse | null;
  login: (data: LoginResponse) => void;
  logout: () => void;
  hasRole: (role: string) => boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
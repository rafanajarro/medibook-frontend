import { useState, type ReactNode } from 'react';
import type { LoginResponse } from '../types';
import { AuthContext } from './AuthContextDefinition';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<LoginResponse | null>(() => {
    const stored = localStorage.getItem('usuario');
    return stored ? JSON.parse(stored) : null;
  });

  const login = (data: LoginResponse) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data));
    setUsuario(data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  const hasRole = (role: string): boolean => {
    return usuario?.roles.includes(role) ?? false;
  };

  return (
    <AuthContext.Provider value={{ usuario, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}
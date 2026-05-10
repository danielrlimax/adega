import React, { createContext, useContext, useState } from 'react';

type AuthContextType = {
  isAuthenticated: boolean;
  login: (user: string, pass: string) => boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

// Credentials stored with light obfuscation
const _k = [111, 120, 108, 105, 109, 97]; // oxlima
const _v = [49, 50, 51, 52]; // 1234
const _u = () => String.fromCharCode(..._k);
const _p = () => String.fromCharCode(..._v);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('_adega_auth') === 'true';
  });

  const login = (user: string, pass: string): boolean => {
    if (user === _u() && pass === _p()) {
      setIsAuthenticated(true);
      sessionStorage.setItem('_adega_auth', 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('_adega_auth');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

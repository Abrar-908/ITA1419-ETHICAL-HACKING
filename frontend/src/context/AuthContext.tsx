import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import api from '../services/api';

interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  department_id?: number;
  job_title?: string;
}

interface AuthContextType {
  user: User | null;
  role: 'admin' | 'employee';
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const deriveAppRole = (backendRole?: string): 'admin' | 'employee' => {
  return backendRole === 'admin' || backendRole === 'analyst' ? 'admin' : 'employee';
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'admin' | 'employee'>('employee');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    const token = api.getToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const fetchedUser = await api.getMe();
      setUser(fetchedUser);
      setRole(deriveAppRole(fetchedUser.role));
    } catch {
      // Token invalid/expired or user removed -> force re-authentication
      api.setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.login(email, password);
    setUser(res.user);
    setRole(deriveAppRole(res.user.role));
    return res.user;
  };

  const register = async (payload: RegisterPayload): Promise<User> => {
    await api.register({
      email: payload.email,
      password: payload.password,
      full_name: payload.full_name,
      role: 'employee',
      department_id: payload.department_id,
      job_title: payload.job_title || 'Staff Member',
    });
    // Immediately authenticate the newly registered user with real JWT
    return await login(payload.email, payload.password);
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network errors during logout cleanup
    } finally {
      api.setToken(null);
      setUser(null);
      setRole('employee');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

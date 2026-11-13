import { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'staff' | 'owner' | 'member' | 'trainer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  trainerContactLink?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  updateProfile: (updates: { name?: string; trainerContactLink?: string }) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (email: string, password: string): boolean => {
    const mockUsers: Record<string, User> = {
      'staff@gym.com': { id: '1', name: 'Maria Santos', email: 'staff@gym.com', role: 'staff' },
      'owner@gym.com': { id: '2', name: 'Roberto Cruz', email: 'owner@gym.com', role: 'owner' },
      'member@gym.com': { id: '3', name: 'Juan dela Cruz', email: 'member@gym.com', role: 'member' },
      'trainer@gym.com': { id: '4', name: 'Coach Ana', email: 'trainer@gym.com', role: 'trainer', trainerContactLink: '' },
      'admin@gym.com': { id: '5', name: 'System Admin', email: 'admin@gym.com', role: 'admin' },
    };

    const foundUser = mockUsers[email];
    if (foundUser && password === 'password') {
      setUser(foundUser);
      return true;
    }
    return false;
  };

  const logout = () => setUser(null);

  const updateProfile = (updates: { name?: string; trainerContactLink?: string }) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

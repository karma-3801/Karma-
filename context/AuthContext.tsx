
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (identifier: string, name: string, gender?: 'male' | 'female' | 'other') => Promise<void>;
  logout: () => void;
  updateProfile: (name: string, avatar: string) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('routine_master_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (identifier: string, name: string, gender?: 'male' | 'female' | 'other') => {
    setIsLoading(true);
    // Simulate biometric/identity processing
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const isEmail = identifier.includes('@');
    const userId = btoa(identifier.toLowerCase()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 10);
    
    const mockUser: User = {
      id: `user-${userId}`,
      name: name,
      email: isEmail ? identifier : '',
      gender: gender,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name || identifier}`,
      contactMethod: isEmail ? 'email' : 'phone',
      contactValue: identifier
    };
    
    localStorage.setItem('routine_master_user', JSON.stringify(mockUser));
    setUser(mockUser);
    setIsLoading(false);
  };

  const updateProfile = (name: string, avatar: string) => {
    if (user) {
      const updatedUser = { ...user, name, avatar };
      setUser(updatedUser);
      localStorage.setItem('routine_master_user', JSON.stringify(updatedUser));
    }
  };

  const logout = () => {
    localStorage.removeItem('routine_master_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

import React, { createContext, useState, useContext, useEffect } from 'react';
import { apiClient } from '@/api/apiClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        checkUserAuth(parsedUser.student_id);
      } catch (e) {
        setIsLoadingAuth(false);
      }
    } else {
      setIsLoadingAuth(false);
    }
  }, []);

  const checkUserAuth = async (studentId) => {
    try {
      setIsLoadingAuth(true);
      const currentUser = await apiClient.auth.me(studentId);
      if (currentUser) {
        setUser(currentUser);
        setIsAuthenticated(true);
      } else {
        logout(false);
      }
    } catch (error) {
      console.error('User auth check failed:', error);
      logout(false);
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const login = async (email, password) => {
    try {
      setIsLoadingAuth(true);
      const data = await apiClient.auth.login(email, password);
      setUser(data.user);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(data.user));
      return data;
    } catch (error) {
      setAuthError(error.message || 'Login failed');
      throw error;
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const register = async (userData) => {
    try {
      setIsLoadingAuth(true);
      const data = await apiClient.auth.register(userData);
      return data;
    } catch (error) {
      setAuthError(error.message || 'Registration failed');
      throw error;
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const logout = (redirect = true) => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
    if (redirect) {
      window.location.href = '/';
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      authError,
      login,
      register,
      logout,
    }}>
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

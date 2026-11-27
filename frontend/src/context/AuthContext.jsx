import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [skinProfile, setSkinProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setSkinProfile(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      setSkinProfile(data.skinProfile || null);
    } catch (_err) {
      setStoredToken(null);
      setUser(null);
      setSkinProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const loginWithToken = async (token) => {
    setStoredToken(token);
    await refreshUser();
  };

  const loginUser = async (username, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    setStoredToken(data.token);
    setUser(data.user);
    setSkinProfile(data.skinProfile || null);
    return data.user;
  };

  const registerUser = async ({ username, password, displayName, email }) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, displayName, email })
    });
    setStoredToken(data.token);
    setUser(data.user);
    setSkinProfile(null);
    return data.user;
  };

  const loginAdmin = async (username, password) => {
    const data = await apiRequest('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    setStoredToken(data.token);
    setUser(data.user);
    setSkinProfile(null);
    return data.user;
  };

  const loginDemoMember = async () => {
    const data = await apiRequest('/auth/demo-member', { method: 'POST' });
    setStoredToken(data.token);
    setUser(data.user);
    setSkinProfile(data.skinProfile || null);
    return data.user;
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setSkinProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user ? user.role : 'guest',
        skinProfile,
        setSkinProfile,
        loading,
        loginWithToken,
        loginUser,
        registerUser,
        loginAdmin,
        loginDemoMember,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authService } from "@/services/endpoints";
import { getAuthToken, setAuthToken } from "@/lib/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const existing = getAuthToken();
    if (!existing) {
      setToken(null);
      setUser(null);
      setLoading(false);
      return;
    }
    setToken(existing);
    try {
      const res = await authService.me();
      setUser(res.data || null);
    } catch {
      setAuthToken(null);
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    const nextToken = res?.data?.token;
    if (nextToken) {
      setAuthToken(nextToken);
      setToken(nextToken);
    }
    setUser(res?.data?.user || null);
    return res;
  };

  const register = async (data) => {
    const res = await authService.register(data);
    const nextToken = res?.data?.token;
    if (nextToken) {
      setAuthToken(nextToken);
      setToken(nextToken);
    }
    setUser(res?.data?.user || null);
    return res;
  };

  const logout = () => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout, refreshMe }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }
  return ctx;
}

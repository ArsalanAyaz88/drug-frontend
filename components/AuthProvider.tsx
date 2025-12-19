"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, getAuthToken, setAuthToken } from "@/lib/auth";

type AuthContextType = {
  token: string | null;
  setToken: (t: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);

  useEffect(() => {
    setTokenState(getAuthToken());
  }, []);

  const setToken = (t: string | null) => {
    setAuthToken(t);
    setTokenState(t);
  };

  const login = async (email: string, password: string) => {
    const res = await api<{ access_token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    setToken(res.access_token);
  };

  const signup = async (email: string, password: string) => {
    await api("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    await login(email, password);
  };

  const logout = () => setToken(null);

  const value = useMemo(() => ({ token, setToken, login, signup, logout }), [token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

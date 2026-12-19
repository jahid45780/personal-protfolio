import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, onUnauthorized, setAuthToken } from "../lib/api";

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "superadmin";
  isActive: boolean;
  lastLoginAt?: string | null;
}

interface AuthContextValue {
  admin: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  needsSetup: boolean;
  requiresSetupCode: boolean;
  setupInitialAdmin: (payload: {
    name: string;
    email: string;
    password: string;
    setupCode?: string;
  }) => Promise<void>;
  login: (payload: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshSetupStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [requiresSetupCode, setRequiresSetupCode] = useState(false);

  const refreshSetupStatus = useCallback(async () => {
    try {
      const [res, profile] = await Promise.all([
        api.get<{ needsSetup: boolean; requiresSetupCode: boolean }>("/auth/setup-status"),
        api.get<AdminUser>("/auth/me").catch(() => null),
      ]);
      setNeedsSetup(res.data.needsSetup);
      setRequiresSetupCode(res.data.requiresSetupCode);
      if (profile?.data) setAdmin(profile.data);
    } catch {
      // Ignore network hiccup during check
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSetupStatus();
    onUnauthorized(() => {
      setAuthToken(null);
      setAdmin(null);
    });
    return () => onUnauthorized(null);
  }, [refreshSetupStatus]);

  const setupInitialAdmin = useCallback(
    async (payload: { name: string; email: string; password: string; setupCode?: string }) => {
      const res = await api.post<{ admin: AdminUser; token: string }>("/auth/setup", payload);
      setAuthToken(res.data.token);
      setAdmin(res.data.admin);
      setNeedsSetup(false);
    },
    []
  );

  const login = useCallback(async (payload: { email: string; password: string }) => {
    const res = await api.post<{ admin: AdminUser; token: string }>("/auth/login", payload);
    setAuthToken(res.data.token);
    setAdmin(res.data.admin);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Always clear local session even if request fails
    } finally {
      setAuthToken(null);
      setAdmin(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        isLoading,
        needsSetup,
        requiresSetupCode,
        setupInitialAdmin,
        login,
        logout,
        refreshSetupStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiClient, setAccessToken } from "./api-client";
import { clearSessionMarker, setSessionMarker } from "./session-marker";
import type { AuthUser } from "./types";

interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  const fetchMe = useCallback(async () => {
    try {
      const data = await apiClient.get<{ user: AuthUser }>("/auth/me");
      setUser(data.user);
      setSessionMarker();
    } catch {
      setUser(null);
      setAccessToken(null);
      clearSessionMarker();
    }
  }, []);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const token = await apiClient.refreshAccessToken();
      if (token) {
        await fetchMe();
      } else {
        clearSessionMarker();
      }
      setIsLoading(false);
    })();
  }, [fetchMe]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiClient.post<LoginResponse>(
      "/auth/login",
      { email, password },
      { skipAuth: true }
    );
    setAccessToken(data.accessToken);
    setUser(data.user);
    setSessionMarker();
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch {
      // ignore network/logout errors, still clear local session
    }
    setAccessToken(null);
    setUser(null);
    clearSessionMarker();
    queryClient.clear();
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser: fetchMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

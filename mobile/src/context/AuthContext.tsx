import React, { createContext, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  TOKEN_STORAGE_KEY,
  USER_INFO_STORAGE_KEY,
} from "../api/client";
import {
  deleteStoredItem,
  getStoredItem,
  setStoredItem,
} from "../utils/storage";

export interface StoredUserInfo {
  username: string;
  neighborhoodName?: string;
}

interface AuthContextValue {
  token: string | null;
  userInfo: StoredUserInfo | null;
  isLoading: boolean;
  signIn: (token: string, info: StoredUserInfo) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [userInfo, setUserInfo] = useState<StoredUserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    let mounted = true;
    async function restoreSession() {
      try {
        const [savedToken, savedUser] = await Promise.all([
          getStoredItem(TOKEN_STORAGE_KEY),
          getStoredItem(USER_INFO_STORAGE_KEY),
        ]);
        if (!mounted) return;
        if (savedToken) {
          setToken(savedToken);
        }
        if (savedUser) {
          try {
            setUserInfo(JSON.parse(savedUser) as StoredUserInfo);
          } catch {
            setUserInfo(null);
          }
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }
    restoreSession();
    return () => {
      mounted = false;
    };
  }, []);

  async function signIn(newToken: string, info: StoredUserInfo) {
    await Promise.all([
      setStoredItem(TOKEN_STORAGE_KEY, newToken),
      setStoredItem(USER_INFO_STORAGE_KEY, JSON.stringify(info)),
    ]);
    setToken(newToken);
    setUserInfo(info);
  }

  async function signOut() {
    await Promise.all([
      deleteStoredItem(TOKEN_STORAGE_KEY),
      deleteStoredItem(USER_INFO_STORAGE_KEY),
    ]);
    setToken(null);
    setUserInfo(null);
    queryClient.clear();
  }

  return (
    <AuthContext.Provider
      value={{ token, userInfo, isLoading, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

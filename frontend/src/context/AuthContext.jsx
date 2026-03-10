import React, { createContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { tokenStore } from "../services/apiClient";

export const AuthContext = createContext();

const USER_STORAGE_KEY = "civiclink_user";

const userStorage = {
  get: () => {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (_error) {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
  },
  set: (user) => localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user)),
  clear: () => localStorage.removeItem(USER_STORAGE_KEY)
};

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(userStorage.get());
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    const bootstrapAuth = async () => {
      const token = tokenStore.get();
      if (!token) {
        setIsBootstrapping(false);
        return;
      }

      try {
        const data = await authService.me();
        setUser(data.user);
        userStorage.set(data.user);
      } catch (_error) {
        tokenStore.clear();
        userStorage.clear();
        setUser(null);
      } finally {
        setIsBootstrapping(false);
      }
    };

    bootstrapAuth();
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    setUser(data.user);
    userStorage.set(data.user);
    tokenStore.set(data.accessToken);
    return data.user;
  };

  const signup = async (payload) => {
    const data = await authService.signup(payload);
    setUser(data.user);
    userStorage.set(data.user);
    tokenStore.set(data.accessToken);
    return data.user;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (_error) {
      // Client state should still clear even if server logout fails.
    }

    setUser(null);
    tokenStore.clear();
    userStorage.clear();
  };

  const value = useMemo(
    () => ({ user, login, signup, logout, isBootstrapping }),
    [user, isBootstrapping]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

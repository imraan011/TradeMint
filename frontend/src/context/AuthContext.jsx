import { createContext, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { refreshSession, setAccessToken, setOnAuthFail } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import * as authService from "@/services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    queryClient.clear();
  }, []);

  useEffect(() => {
    setOnAuthFail(() => {
      clearSession();
    });

    // page reload par httpOnly refresh cookie se silent session restore karo
    refreshSession()
      .then(({ user: restoredUser }) => {
        setUser(restoredUser);
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [clearSession]);

  const login = async (credentials) => {
    const { accessToken, user: loggedInUser } = await authService.login(credentials);
    setAccessToken(accessToken);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    if (data?.accessToken) {
      setAccessToken(data.accessToken);
      setUser(data.user);
    }
    return data;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // logout endpoint fail ho tab bhi client session clear karo
    }
    clearSession();
    navigate("/login", { replace: true });
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    role: user?.roles ?? null,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

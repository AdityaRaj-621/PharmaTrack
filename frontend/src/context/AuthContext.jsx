import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axiosInstance, { setAuthFailureHandler } from "../api/axiosInstance";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(
    localStorage.getItem("accessToken")
  );
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(
    Boolean(localStorage.getItem("accessToken"))
  );

  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    setAccessToken(null);
    setUser(null);
    setAuthLoading(false);
  }, []);

  const refreshUser = useCallback(async () => {
    const response = await axiosInstance.get("auth/me/");
    setUser(response.data);
    return response.data;
  }, []);

  useEffect(() => {
    setAuthFailureHandler(logout);
    return () => setAuthFailureHandler(null);
  }, [logout]);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("accessToken");

    if (!token) {
      return undefined;
    }

    axiosInstance
      .get("auth/me/")
      .then((response) => {
        if (!active) return;
        setUser(response.data);
        setAccessToken(localStorage.getItem("accessToken"));
      })
      .catch(() => {
        if (!active) return;
        logout();
      })
      .finally(() => {
        if (!active) return;
        setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [logout]);

  const login = async (username, password) => {
    const response = await axiosInstance.post("auth/token/", {
      username,
      password,
    });

    const { access, refresh } = response.data;

    localStorage.setItem("accessToken", access);
    localStorage.setItem("refreshToken", refresh);

    setAccessToken(access);

    try {
      const meResponse = await axiosInstance.get("auth/me/");
      setUser(meResponse.data);
    } catch (err) {
      logout();
      throw err;
    }
  };

  const isAuthenticated = Boolean(accessToken && user);
  const isOwner = user?.role === "OWNER";

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        user,
        isOwner,
        isAuthenticated,
        authLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}

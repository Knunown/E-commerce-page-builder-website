import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/router";
import { fetchJSON, setAccessToken } from "../lib/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const data = await fetchJSON("/api/auth/refresh", { method: "POST" });
        setAccessToken(data.accessToken);
        if (data.user) {
          setUser(data.user);
          localStorage.setItem("user", JSON.stringify(data.user));
        }
      } catch (err) {
        console.log("No active session");
        setAccessToken(null);
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const data = await fetchJSON("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    setAccessToken(data.accessToken);
    setUser(data.user);
    localStorage.setItem("user", JSON.stringify(data.user));
  };

  const register = async (userData) => {
    return await fetchJSON("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(userData)
    });
  };

  const logout = async () => {
    try {
      await fetchJSON("/api/auth/logout", { method: "POST" });
    } finally {
      setAccessToken(null);
      setUser(null);
      localStorage.removeItem("user");
      router.push("/login");
    }
  };

  // Bỏ if (loading) return null — để CartContext mount sớm
  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
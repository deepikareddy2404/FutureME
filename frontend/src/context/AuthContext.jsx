import { createContext, useContext, useEffect, useState } from "react";
import { api, setToken, clearToken, getToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session from localStorage token
    if (getToken()) {
      api.me()
        .then((data) => setUser(data.user))
        .catch(() => { clearToken(); setUser(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function register({ name, email, password }) {
    const data = await api.register({ name, email, password });
    if (data.token) setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function login({ email, password }) {
    const data = await api.login({ email, password });
    if (data.token) setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    clearToken();
    setUser(null);
    await api.logout().catch(() => {});
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
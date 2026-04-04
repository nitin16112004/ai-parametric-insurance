import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = sessionStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // ✅ LOGIN
  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { email, password });

      const token = res?.data?.data?.token;
      const userData = res?.data?.data?.user;

      if (!token || !userData) {
        return { ok: false, message: "Invalid server response" };
      }

      const role = userData?.role || "user";

      // ✅ store session
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(userData));
      sessionStorage.setItem("role", role);

      setUser(userData);

      // return user for role-based redirect in Login.jsx
      return { ok: true, user: userData };
    } catch (e) {
      return {
        ok: false,
        message: e?.response?.data?.message || "Login failed",
      };
    } finally {
      setLoading(false);
    }
  };

  // ✅ REGISTER
  const register = async (payload) => {
    setLoading(true);
    try {
      const res = await api.post("/api/auth/register", payload);

      const token = res?.data?.data?.token;
      const userData = res?.data?.data?.user;

      // optional auto-login after register
      if (token && userData) {
        const role = userData?.role || "user";
        sessionStorage.setItem("token", token);
        sessionStorage.setItem("user", JSON.stringify(userData));
        sessionStorage.setItem("role", role);
        setUser(userData);
      }

      return { ok: true, user: userData || null };
    } catch (e) {
      return {
        ok: false,
        message: e?.response?.data?.message || "Register failed",
      };
    } finally {
      setLoading(false);
    }
  };

  // ✅ LOGOUT
  const logout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("role");
    setUser(null);
  };

  // ✅ AUTO RESTORE SESSION
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("user");
      if (raw && !user) {
        const parsed = JSON.parse(raw);
        setUser(parsed);

        // ensure role key exists after refresh
        if (parsed?.role && !sessionStorage.getItem("role")) {
          sessionStorage.setItem("role", parsed.role);
        }
      }
    } catch {
      sessionStorage.clear();
      setUser(null);
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// ✅ custom hook
export const useAuth = () => useContext(AuthContext);
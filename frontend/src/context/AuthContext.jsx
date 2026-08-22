import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, registerUser, getCurrentUser } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on first load, and verify the stored JWT against the
  // backend rather than trusting localStorage blindly — an expired or
  // tampered token gets the user logged out instead of silently "working".
  useEffect(() => {
    const storedUser = localStorage.getItem("cp_user");
    const storedToken = localStorage.getItem("cp_token");

    if (!storedUser || !storedToken) {
      setLoading(false);
      return;
    }

    // Show the cached user immediately so the UI doesn't flash, then confirm.
    setUser(JSON.parse(storedUser));

    getCurrentUser()
      .then((freshUser) => {
        setUser(freshUser);
        localStorage.setItem("cp_user", JSON.stringify(freshUser));
      })
      .catch(() => {
        localStorage.removeItem("cp_token");
        localStorage.removeItem("cp_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = (data) => {
    const { token, ...userData } = data;
    localStorage.setItem("cp_token", token);
    localStorage.setItem("cp_user", JSON.stringify(userData));
    setUser(userData);
  };

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    persistSession(data);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    persistSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("cp_token");
    localStorage.removeItem("cp_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

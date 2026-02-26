// ─────────────────────────────────────────────────────────────────────────────
// context/AuthContext.jsx
// Stores the logged-in user globally so every page can access it
// ─────────────────────────────────────────────────────────────────────────────

import { createContext, useContext, useState, useEffect } from "react";
import { loginUser, getMe } from "../utils/api.js";

// 1. Create the context
const AuthContext = createContext(null);

// 2. Provider wraps the whole app (in index.js)
export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // On app load: if a token exists in localStorage, restore the session
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      getMe()
        .then((res) => setUser(res.data))
        .catch(()  => localStorage.removeItem("token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // Called from Login page
  const login = async (email, password) => {
    const { data } = await loginUser(email, password);
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  };

  // Called from NavBar logout button
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Custom hook – use this in any component: const { user } = useAuth();
export const useAuth = () => useContext(AuthContext);
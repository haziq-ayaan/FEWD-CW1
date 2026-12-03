import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { setUnauthorizedHandler } from "../services/api";

const TOKEN_KEY = "token";
const USER_KEY = "user";

// Load a saved session from localStorage (Lab 7 stores the token there)
const loadSession = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return { token: null, user: null };
  try {
    return { token, user: JSON.parse(localStorage.getItem(USER_KEY)) };
  } catch {
    return { token, user: null };
  }
};

export function AuthProvider({ children }) {
  // Lazy initial state: loadSession only runs on the first render
  const [session, setSession] = useState(loadSession);
  const [sessionExpired, setSessionExpired] = useState(false);

  const login = (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setSessionExpired(false);
    setSession({ token, user });
  };

  // useCallback keeps the same function between renders, so the effect below
  // only runs once rather than after every render
  const logout = useCallback((reason) => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setSessionExpired(reason === "expired");
    setSession({ token: null, user: null });
  }, []);

  // The server checks the token on every request. If it has expired (or is fake)
  // the server replies 401, and the API service calls this to log the user out
  // and show a "session expired" message on the login page.
  useEffect(() => {
    setUnauthorizedHandler(() => logout("expired"));
  }, [logout]);

  const value = {
    token: session.token,
    user: session.user,
    isLoggedIn: Boolean(session.token),
    sessionExpired,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

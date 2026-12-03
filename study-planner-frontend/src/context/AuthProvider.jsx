import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import { setUnauthorizedHandler } from "../services/api";

const TOKEN_KEY = "token";
const USER_KEY = "user";

// Reads the expiry time ("exp", in seconds) from inside a JWT.
// A JWT is three base64 sections; the middle one is the JSON payload.
// This only READS the token - the server still verifies the signature.
const getTokenExpiry = (token) => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

const isTokenValid = (token) => {
  if (!token) return false;
  const expiry = getTokenExpiry(token);
  return expiry !== null && expiry > Date.now();
};

// Load a saved session from localStorage, ignoring it if the token has expired
const loadSession = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!isTokenValid(token)) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return { token: null, user: null };
  }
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

  const login = useCallback((token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setSessionExpired(false);
    setSession({ token, user });
  }, []);

  const logout = useCallback((reason) => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setSessionExpired(reason === "expired");
    setSession({ token: null, user: null });
  }, []);

  // If any API call returns 401, log out and tell the user their session expired
  useEffect(() => {
    setUnauthorizedHandler(() => logout("expired"));
  }, [logout]);

  // Log out automatically at the moment the token expires
  useEffect(() => {
    if (!session.token) return;
    const msLeft = getTokenExpiry(session.token) - Date.now();
    const timer = setTimeout(() => logout("expired"), Math.max(msLeft, 0));
    return () => clearTimeout(timer); // cleanup when the token changes or on unmount
  }, [session.token, logout]);

  // useMemo stops every consumer re-rendering unless the session actually changes
  const value = useMemo(
    () => ({
      token: session.token,
      user: session.user,
      isLoggedIn: Boolean(session.token),
      sessionExpired,
      login,
      logout,
    }),
    [session, sessionExpired, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// Small wrapper so components write useAuth() instead of useContext(AuthContext),
// and get a clear error if they're used outside the provider.
export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}

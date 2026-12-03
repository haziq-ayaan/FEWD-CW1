import { createContext } from "react";

// Holds who is logged in. Provided by AuthProvider, read with the useAuth() hook.
export const AuthContext = createContext(null);

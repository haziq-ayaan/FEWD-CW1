import { useEffect, useState } from "react";
import useLocalStorage from "./useLocalStorage";

export const THEME_KEY = "study-planner:theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Light/dark theme. By default the app follows the operating system setting.
 * Once the user picks a theme it is saved in localStorage and wins over the OS.
 * The theme is applied as data-theme on <html>; the CSS only remaps colour tokens,
 * so no component needs to know which theme is active.
 */
export default function useTheme() {
  const [savedTheme, setSavedTheme] = useLocalStorage(THEME_KEY, null); // null = follow OS
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia?.(DARK_QUERY).matches ?? false
  );

  // Keep up to date if the user changes their OS setting while the app is open
  useEffect(() => {
    const query = window.matchMedia?.(DARK_QUERY);
    if (!query) return;
    const handleChange = (e) => setSystemDark(e.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange); // cleanup
  }, []);

  // Apply the saved choice to the page
  useEffect(() => {
    const root = document.documentElement;
    if (savedTheme) root.dataset.theme = savedTheme;
    else delete root.dataset.theme;
  }, [savedTheme]);

  const theme = savedTheme ?? (systemDark ? "dark" : "light");
  const toggleTheme = () => setSavedTheme(theme === "dark" ? "light" : "dark");

  return { theme, toggleTheme };
}

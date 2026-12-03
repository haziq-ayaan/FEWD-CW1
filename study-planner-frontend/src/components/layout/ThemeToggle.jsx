import useTheme from "../../hooks/useTheme";

// A toggle button: aria-pressed tells screen readers whether dark mode is on
// (Lecture 8: a native <button> with aria-pressed, not a clickable <div>).
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm theme-toggle"
      aria-pressed={isDark}
      onClick={toggleTheme}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <span aria-hidden="true">{isDark ? "☾" : "☀"}</span>
      <span className="theme-toggle__label">Dark mode</span>
    </button>
  );
}

import { useEffect, useState } from "react";

// Custom hook from Lab 8: works like useState, but the value is also saved in
// localStorage so it survives a page refresh or coming back later.
// Used to remember each user's search/filter choices.

function getStoredValue(key, defaultValue) {
  try {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : defaultValue;
  } catch {
    // Storage can be unavailable (e.g. private browsing) or hold bad data
    return defaultValue;
  }
}

export default function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => getStoredValue(key, defaultValue));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore - the app still works, it just won't remember the setting
    }
  }, [key, value]);

  return [value, setValue];
}

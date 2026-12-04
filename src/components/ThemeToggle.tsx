"use client";

import { useDictionary } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dictionary = useDictionary();
  const labels = dictionary.common.themeSwitcher;
  const isDark = theme === "dark";

  return (
    <button
      aria-label={isDark ? labels.toLight : labels.toDark}
      aria-pressed={isDark}
      className="theme-toggle"
      data-testid="theme-toggle"
      onClick={toggleTheme}
      title={isDark ? labels.toLight : labels.toDark}
      type="button"
    >
      <span aria-hidden="true" className="theme-toggle-icon">
        {isDark ? "☀" : "☾"}
      </span>
    </button>
  );
}

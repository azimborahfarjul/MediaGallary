"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

interface ThemeToggleProps {
  className?: string;
  variant?: "default" | "sidebar";
}

export default function ThemeToggle({
  className = "",
  variant = "default",
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("cl-saas-theme");
    const nextTheme: Theme = storedTheme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("cl-saas-theme", nextTheme);
    setTheme(nextTheme);
  };

  const nextMode = theme === "light" ? "dark" : "light";
  const Icon = theme === "light" ? Moon : Sun;
  const variantClasses =
    variant === "sidebar"
      ? "border-sidebar-line bg-white/[0.04] text-sidebar-text hover:bg-white/[0.1]"
      : "border-line bg-surface text-muted hover:bg-surface-muted";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={"Switch to " + nextMode + " mode"}
      aria-pressed={theme === "dark"}
      title={"Switch to " + nextMode + " mode"}
      className={
        "inline-flex h-9 w-9 items-center justify-center rounded-lg border transition " +
        variantClasses +
        " " +
        className
      }
    >
      <Icon className="h-4 w-4" />
      <span className="sr-only">{theme === "light" ? "Dark mode" : "Light mode"}</span>
    </button>
  );
}

"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";
export const THEME_STORAGE_KEY = "taskly-theme";
export const THEME_CHANGE_EVENT = "taskly-theme-change";
let sessionTheme: Theme | undefined;

export function getTheme(): Theme {
  let saved: string | null = null;
  try { saved = window.localStorage.getItem(THEME_STORAGE_KEY); } catch {}
  return sessionTheme ?? (saved === "light" || saved === "dark" ? saved :
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      resetSessionTheme();
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
    media.removeEventListener("change", onChange);
  };
}

export function resetSessionTheme() { sessionTheme = undefined; }

function getServerTheme(): Theme { return "light"; }

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    sessionTheme = next;
    try { window.localStorage.setItem(THEME_STORAGE_KEY, next); } catch {}
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }

  const label = "Switch to " + (theme === "light" ? "dark" : "light") + " theme";
  return (
    <button type="button" className="taskly-icon-button" onClick={toggleTheme}
      aria-label={label} title={label} aria-pressed={theme === "dark"}>
      {theme === "light" ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}
    </button>
  );
}

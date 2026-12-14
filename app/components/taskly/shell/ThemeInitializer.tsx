"use client";

import { useEffect } from "react";
import { getTheme, resetSessionTheme, THEME_CHANGE_EVENT, THEME_STORAGE_KEY } from "./ThemeToggle";

export function ThemeInitializer() {
  useEffect(() => {
    const applyTheme = () => {
      document.documentElement.dataset.theme = getTheme();
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) {
        resetSessionTheme();
        applyTheme();
      }
    };

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    applyTheme();
    window.addEventListener("storage", handleStorage);
    window.addEventListener(THEME_CHANGE_EVENT, applyTheme);
    media.addEventListener("change", applyTheme);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(THEME_CHANGE_EVENT, applyTheme);
      media.removeEventListener("change", applyTheme);
    };
  }, []);

  return null;
}

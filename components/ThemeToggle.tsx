"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const subscribe = () => () => {};

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // O tema só é conhecido no navegador; antes disso, o rótulo é o do tema claro.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button type="button" className="pill" onClick={() => setTheme(dark ? "light" : "dark")}>
      {dark ? "Dia" : "Noite"}
    </button>
  );
}

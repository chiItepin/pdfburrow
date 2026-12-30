import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";
import { useHydrated } from "./useHydrated";
import {
  applyTheme,
  defaultTheme,
  readTheme,
  saveTheme,
  subscribeTheme,
  type Theme,
} from "./theme";

interface ThemeContextValue {
  readonly theme: Theme;
  readonly error: string;
  readonly setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const hydrated = useHydrated();
  const [preference, setPreference] = useState(readTheme);
  useLayoutEffect(() => {
    if (!hydrated) {
      return;
    }
    applyTheme(preference.theme);
  }, [hydrated, preference.theme]);
  useEffect(() => subscribeTheme(setPreference), []);
  const setTheme = (theme: Theme) => {
    setPreference(saveTheme(theme));
  };
  return (
    <ThemeContext.Provider
      value={{
        theme: hydrated ? preference.theme : defaultTheme,
        error: hydrated ? preference.error : "",
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }
  return context;
};

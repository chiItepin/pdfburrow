export type Theme = "light" | "dark";
export const defaultTheme: Theme = "light";
const storageKey = "pdfburrow-theme";
const storageMessage = "Your theme could not be saved. It will apply only to this visit.";

export const readTheme = (): { theme: Theme; error: string } => {
  if (typeof window === "undefined") {
    return { theme: defaultTheme, error: "" };
  }
  try {
    const value = localStorage.getItem(storageKey);
    if (value === null || value === "light" || value === "dark") {
      return { theme: value ?? defaultTheme, error: "" };
    }
    console.warn("PDFBurrow found an invalid saved theme preference.");
    return {
      theme: defaultTheme,
      error: `The saved theme was not recognized. Using ${defaultTheme} mode.`,
    };
  } catch (error) {
    console.warn("PDFBurrow could not read the theme preference.", error);
    return { theme: defaultTheme, error: storageMessage };
  }
};

export const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  const color = getComputedStyle(root).getPropertyValue("--background").trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
};

export const saveTheme = (theme: Theme) => {
  try {
    localStorage.setItem(storageKey, theme);
    return { theme, error: "" };
  } catch (cause) {
    console.warn("PDFBurrow could not save the theme preference.", cause);
    return { theme, error: storageMessage };
  }
};

export const subscribeTheme = (update: (preference: ReturnType<typeof readTheme>) => void) => {
  const sync = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) {
      update(readTheme());
    }
  };
  window.addEventListener("storage", sync);
  return () => window.removeEventListener("storage", sync);
};

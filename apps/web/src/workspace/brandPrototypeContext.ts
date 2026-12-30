import { createContext, useContext, type ReactNode } from "react";
import type { tools } from "./tools";

export const BrandContext = createContext<{
  mark: ReactNode;
  hero: ReactNode;
  upload?: ReactNode;
  tool?: (route: (typeof tools)[number]["route"], label: string) => ReactNode;
} | null>(null);
export const useBrand = () => useContext(BrandContext);

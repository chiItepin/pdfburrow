import { createContext, useContext, type ReactNode } from "react";

export const BrandContext = createContext<{ mark: ReactNode; hero: ReactNode } | null>(null);
export const useBrand = () => useContext(BrandContext);

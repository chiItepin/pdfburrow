// Throwaway: compare restrained identities across PDFBurrow with ?variant=A, B, C or D.
import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { LockKeyhole } from "lucide-react";
import { useHydrated } from "./useHydrated";
import { BrandContext } from "./brandPrototypeContext";
import { PrototypeSwitcher } from "./PrototypeSwitcher";
import { brandStyles } from "./brandPrototypeStyles";
import { ThemeProvider } from "./ThemeProvider";
import { PaperTray, renderInkTool } from "./InkPrototypeArt";

export const Folio = () => (
  <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
    <path d="M3 6 14 9v20L3 26zM17 9l12-6v20l-12 6z" />
    <path d="M6 2l10 3 7-3-8 5z" opacity=".65" />
  </svg>
);

export const Index = () => (
  <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
    <path d="M3 4h16a9 9 0 0 1 0 18h-6v-6h6a3 3 0 0 0 0-6H3zM3 13h7v15H3z" />
  </svg>
);

export const Haven = () => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
    <path d="M3 28V16a13 13 0 0 1 26 0v12M9 28V16a7 7 0 0 1 14 0v12M15 28V16a1 1 0 0 1 2 0v12" />
  </svg>
);

const brands = [
  { key: "A", name: "Folio", mark: <Folio /> },
  { key: "B", name: "Index", mark: <Index /> },
  { key: "C", name: "Haven", mark: <Haven /> },
  { key: "D", name: "E-Ink", mark: <Folio /> },
] as const;

export const BrandPrototype = ({ initial, children }: { initial: string; children: ReactNode }) => {
  const hydrated = useHydrated();
  const [key, setKey] = useState(initial);
  const current = Math.max(
    0,
    brands.findIndex((brand) => brand.key === key),
  );
  const brand = brands[current] ?? brands[0];
  useLayoutEffect(() => {
    document.documentElement.dataset.brand = brand.key;
    return () => {
      delete document.documentElement.dataset.brand;
    };
  }, [brand.key]);
  useEffect(() => {
    const sync = () => setKey(new URLSearchParams(location.search).get("variant") ?? "A");
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const hero = (
    <div className="brand-heading">
      <h2 id="home-heading">Start with a PDF</h2>
      <span>
        <LockKeyhole size={13} aria-hidden="true" />
        Files stay on your device
      </span>
    </div>
  );
  return (
    <ThemeProvider paper={brand.key === "D"}>
      <BrandContext.Provider
        value={
          hydrated
            ? {
                mark: brand.mark,
                hero,
                ...(brand.key === "D" ? { upload: <PaperTray />, tool: renderInkTool } : {}),
              }
            : null
        }
      >
        {children}
        {hydrated && (
          <>
            <style>{brandStyles}</style>
            <PrototypeSwitcher variants={brands} current={current} onChange={setKey} />
          </>
        )}
      </BrandContext.Provider>
    </ThemeProvider>
  );
};

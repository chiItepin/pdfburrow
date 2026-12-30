import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { PdfDropPrototype } from "./workspace/PdfDropPrototype";
import { App } from "@/App";
import { ThemeProvider } from "./workspace/ThemeProvider";
import { pageRegistry } from "./workspace/pageRegistry";

const root = document.getElementById("root");
if (!root) {
  throw new Error("The application root is missing.");
}

const page = pageRegistry.find((page) => page.route === root.dataset.pageRoute);
if (!page || page.source !== "react") {
  throw new Error("The prerendered application route is missing or invalid.");
}

declare const process: { env: { NODE_ENV: string } };
const prototype =
  process.env.NODE_ENV === "development" &&
  page.route === "home" &&
  new URLSearchParams(location.search).has("variant");
const application = (
  <StrictMode>
    <ThemeProvider>
      <App initialRoute={page.route} homePrototype={prototype && <PdfDropPrototype />} />
    </ThemeProvider>
  </StrictMode>
);
if (prototype) {
  createRoot(root).render(application);
} else {
  hydrateRoot(root, application);
}

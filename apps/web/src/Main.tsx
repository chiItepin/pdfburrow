import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { App } from "@/App";
import { ThemeProvider } from "./workspace/ThemeProvider";
import { pageRegistry } from "./workspace/pageRegistry";
import { BrandPrototype } from "./workspace/BrandPrototype";

declare const process: { env: { NODE_ENV: string } };

const root = document.getElementById("root");
if (!root) {
  throw new Error("The application root is missing.");
}

const page = pageRegistry.find((page) => page.route === root.dataset.pageRoute);
if (!page || page.source !== "react") {
  throw new Error("The prerendered application route is missing or invalid.");
}

const app = <App initialRoute={page.route} />;
const variant =
  process.env.NODE_ENV === "development" && new URLSearchParams(location.search).get("variant");
hydrateRoot(
  root,
  <StrictMode>
    {variant ? (
      <BrandPrototype initial={variant}>{app}</BrandPrototype>
    ) : (
      <ThemeProvider>{app}</ThemeProvider>
    )}
  </StrictMode>,
);

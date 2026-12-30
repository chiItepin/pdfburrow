import {
  Files,
  Images,
  Scissors,
  FileMinus,
  Signature,
  ShieldCheck,
  ClipboardPen,
  type LucideIcon,
} from "lucide-react";
import type { ToolRoute } from "./routes";
import type { InputRow } from "./types";

type DocumentRoute = Exclude<ToolRoute, "home" | "not-found">;
type Entry = {
  label: string;
  caption: string;
  description: string;
  icon: LucideIcon;
  input: InputRow["kind"] | "seal";
};

const catalog = {
  forms: {
    route: "forms",
    input: "form",
    caption: "Complete form fields",
    label: "Fill & sign",
    description: "Complete PDF form fields, then download or prepare a copy for visual signing.",
    icon: ClipboardPen,
  },
  markup: {
    route: "markup",
    input: "markup",
    caption: "Add signatures, notes and highlights",
    label: "Sign & annotate PDF",
    description:
      "Draw your signature, highlight passages, and add notes without uploading your PDF.",
    icon: Signature,
  },
  seal: {
    route: "seal",
    input: "seal",
    caption: "Seal or verify a document",
    label: "Personal seal",
    description: "Sign exact PDF bytes with a local key, or verify a separate cryptographic proof.",
    icon: ShieldCheck,
  },
  merge: {
    route: "merge",
    input: "pdf",
    caption: "Combine files in order",
    label: "Merge PDFs",
    description: "Bring multiple PDFs together in the order you choose.",
    icon: Files,
  },
  split: {
    route: "split",
    input: "pdf",
    caption: "Save pages as separate PDFs",
    label: "Split / Extract",
    description: "Keep the pages you need, or split one PDF into several.",
    icon: Scissors,
  },
  remove: {
    route: "remove",
    input: "pdf",
    caption: "Keep only the pages you need",
    label: "Remove pages",
    description: "Remove unwanted pages and keep the rest in their original order.",
    icon: FileMinus,
  },
  images: {
    route: "images",
    input: "image",
    caption: "Turn JPEGs and PNGs into a PDF",
    label: "Images to PDF",
    description: "Turn your JPEG and PNG images into a PDF.",
    icon: Images,
  },
} as const satisfies { [Route in DocumentRoute]: Entry & { route: Route } };

export type Tool = (typeof catalog)[DocumentRoute];
export type DraftRoute = Exclude<Tool, { input: "seal" }>["route"];
export type PdfDraftRoute = Exclude<Tool, { input: "seal" | "image" }>["route"];
const all = Object.values(catalog);
const pdfTools = all.filter((tool) => tool.input !== "image");

export const toolCatalog = {
  all: (): readonly Tool[] => all,
  forPdf: (): readonly (typeof pdfTools)[number][] => pdfTools,
  get: <Route extends DocumentRoute>(route: Route) => catalog[route],
  title: (route: ToolRoute) =>
    route === "home" ? "Home" : route === "not-found" ? "Tool not found" : catalog[route].label,
};

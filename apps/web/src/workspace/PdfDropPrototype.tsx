// Throwaway: which single PDF target should open the home page? /?variant=A, B or C.
import { Input } from "@repo/core-ui";
import { FileUp, FolderOpen, Plus, Upload } from "lucide-react";
import { useState } from "react";
import { PrototypeSwitcher } from "./PrototypeSwitcher";

export const VariantA = () => (
  <span className="flex flex-col items-center gap-3">
    <FileUp className="mb-2 size-12 text-primary" strokeWidth={1.4} />
    <span className="text-2xl font-semibold tracking-tight">Drop a PDF here</span>
    <span className="text-sm text-muted-foreground">
      or <span className="text-foreground underline underline-offset-4">choose a file</span>
    </span>
  </span>
);

export const VariantB = () => (
  <span className="flex w-full flex-wrap items-center justify-center gap-4 sm:justify-between">
    <span className="flex items-center gap-3 text-lg font-medium">
      <FolderOpen className="size-7" /> Drop a PDF
    </span>
    <span className="flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm text-primary-foreground">
      <Upload className="size-4" /> Choose file
    </span>
  </span>
);

export const VariantC = () => (
  <span className="flex flex-col items-center gap-5">
    <Plus className="size-24 transition-transform group-hover:scale-110" strokeWidth={1} />
    <span className="text-3xl font-medium tracking-tight sm:text-5xl">Add a PDF</span>
    <span>Click or drop anywhere in this box</span>
  </span>
);

const variants = [
  { key: "A", name: "Centered", view: VariantA, style: "max-w-xl min-h-72 border-dashed" },
  { key: "B", name: "Compact", view: VariantB, style: "max-w-lg shadow-sm" },
  { key: "C", name: "Full page", view: VariantC, style: "min-h-[75dvh] bg-muted/50 border-dashed" },
];

export const PdfDropPrototype = () => {
  const [key, setKey] = useState(() => new URLSearchParams(location.search).get("variant"));
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const current = Math.max(
    0,
    variants.findIndex((variant) => variant.key === key),
  );
  const { view: View, style } = variants[current] ?? variants[0]!;
  const select = (files: FileList) => {
    const file = files[0];
    setMessage(
      files.length === 1 && file && /\.pdf$/i.test(file.name)
        ? `Selected: ${file.name}`
        : "Choose one PDF file.",
    );
  };
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-20 text-foreground">
      <div
        className={`group relative flex w-full flex-col items-center justify-center gap-4 rounded-2xl border-2 p-7 text-center transition-colors hover:border-primary focus-within:ring-2 focus-within:ring-ring ${style} ${dragging ? "border-primary bg-accent" : "border-muted-foreground/40"}`}
      >
        <View />
        <span role="status" className="max-w-full text-sm break-all empty:hidden">
          {message}
        </span>
        <Input
          type="file"
          aria-label="Choose or drop a PDF"
          accept=".pdf,application/pdf"
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            select(event.dataTransfer.files);
          }}
          onChange={({ currentTarget }) => {
            if (currentTarget.files?.length) {
              select(currentTarget.files);
            }
            currentTarget.value = "";
          }}
        />
      </div>
      <PrototypeSwitcher variants={variants} current={current} onChange={setKey} />
    </main>
  );
};

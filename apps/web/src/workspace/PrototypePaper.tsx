import { useEffect, useState, type RefObject } from "react";
import { pdfLimits } from "./resourcePolicy";

export const useLocalPages = (source: RefObject<File | null>, sample: boolean) => {
  const [urls, setUrls] = useState<string[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (sample) return;
    const file = source.current;
    if (!file) return;
    const abort = new AbortController();
    const { signal } = abort;
    const images: string[] = [];
    const load = async () => {
      const { validatePdf } = await import("@repo/pdf-engine/merge");
      signal.throwIfAborted();
      const result = await validatePdf(
        { id: "prototype", name: file.name, blob: file },
        { signal, limits: pdfLimits },
      );
      if (result.kind === "failure") throw new Error(result.message);
      if (result.kind !== "success") return;
      const { previewPdfPage } = await import("@repo/pdf-engine/preview");
      for (let i = 1; i <= Math.min(8, result.value.pageCount); i++) {
        const image = await previewPdfPage(
          file,
          signal,
          i,
          { inputBytes: pdfLimits.perInputBytes },
          960,
        );
        signal.throwIfAborted();
        images.push(URL.createObjectURL(image.blob));
      }
      setUrls(images);
    };
    void load().catch((reason: unknown) => {
      if (!signal.aborted)
        setError(reason instanceof Error ? reason.message : "Could not preview this PDF.");
    });
    return () => {
      abort.abort();
      images.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [source, sample]);
  return { urls, error };
};

export type Sheet = { id: number; url?: string; marks: string[] };
const sections = [
  "Design agreement",
  "Scope of work",
  "Schedule",
  "Payment terms",
  "Approvals",
  "Appendix",
];
export const PrototypePaper = ({ sheet }: { sheet: Sheet }) => (
  <div className="@container relative w-full overflow-hidden border border-neutral-300 bg-white text-left font-serif text-neutral-900 shadow-sm">
    {sheet.url ? (
      <img className="w-full" src={sheet.url} alt={`Source page ${sheet.id}`} />
    ) : (
      <div className="relative aspect-[.773] p-[10%] text-[3cqw] leading-relaxed whitespace-normal">
        <div className="flex justify-between border-b border-neutral-800 pb-[4%] font-sans text-[2.2cqw] font-semibold tracking-widest uppercase">
          <span>Fieldwork Studio</span>
          <span>FS / 026</span>
        </div>
        <div className="mt-[12%] text-[7.5cqw] leading-tight tracking-tight">
          {sections[sheet.id - 1] ?? "Appendix"}
        </div>
        <div className="mt-[3%] italic">Prepared for Alder & Co. · 12 June 2026</div>
        <div className="mt-[10%] border-t pt-[5%] font-semibold">
          0{sheet.id} &nbsp; / &nbsp; Project overview
        </div>
        <p className="mt-[3%]">
          This agreement outlines the design and production of a printed field guide. The studio and
          client will work together from the first sketches to final delivery.
        </p>
        <div className="mt-[6%] font-semibold">Deliverables</div>
        {["Editorial direction", "Illustration studies", "Print-ready artwork"].map((text, i) => (
          <div key={text} className="flex justify-between border-b py-[2%]">
            <span>{text}</span>
            <span>Phase {i + 1}</span>
          </div>
        ))}
        <div className="absolute inset-x-[10%] bottom-[6%] flex justify-between border-t pt-[2%] text-[2.4cqw]">
          <span>Fieldwork Studio / Alder & Co.</span>
          <span>{sheet.id}</span>
        </div>
      </div>
    )}
    <div className="absolute right-[9%] bottom-[12%] flex flex-col items-end">
      {sheet.marks.map((mark, i) => (
        <span key={i} className="border-b border-black bg-white/95 px-[2cqw] text-[4cqw] italic">
          {mark}
        </span>
      ))}
    </div>
  </div>
);

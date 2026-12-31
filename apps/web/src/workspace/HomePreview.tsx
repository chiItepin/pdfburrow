import { Button } from "@repo/core-ui";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { formPreviewSources, renderPdfPagePreview } from "./previewRenderers";
import { pdfLimits } from "./resourcePolicy";
import type { useInputDraft } from "./useInputDraft";
import { usePreviews } from "./usePreviews";

const renderPage = async (file: File, signal: AbortSignal, id: string) => {
  if (!id.startsWith("preview:")) {
    return renderPdfPagePreview(file, signal, id);
  }
  const { previewPdfPage } = await import("@repo/pdf-engine/preview");
  return (
    await previewPdfPage(
      file,
      signal,
      Number(id.slice(8)),
      { inputBytes: pdfLimits.perInputBytes },
      1200,
    )
  ).blob;
};

export const HomePreview = ({
  draft,
  page,
  onPage,
  selected,
  onToggle,
  locked,
}: {
  draft: ReturnType<typeof useInputDraft>;
  page: number;
  onPage: (page: number) => void;
  selected: readonly number[] | null;
  onToggle: (page: number) => void;
  locked: boolean;
}) => {
  const count = draft.pageCount;
  const start = Math.max(1, Math.min(page - 2, count - 4));
  const visible = Array.from({ length: Math.min(count, 5) }, (_, i) => start + i);
  const id = `preview:${page}`;
  const { thumbnails, retry } = usePreviews(
    [id, ...visible.map(String)],
    draft.files.get,
    locked,
    renderPage,
    draft.inputs[0]?.id,
    formPreviewSources(draft.inputs),
  );
  const image = thumbnails.get(id);
  return (
    <div className="min-w-0">
      <div className="rounded-lg border bg-muted/50 p-3">
        <div className="flex h-[min(52dvh,42rem)] items-center justify-center">
          {image?.state === "ready" ? (
            <img
              src={image.url}
              alt={`Preview of page ${page}`}
              className="max-h-full max-w-full border shadow-sm"
            />
          ) : image?.state === "error" ? (
            <div className="space-y-2 text-center text-sm">
              <p>{image.message}</p>
              <Button variant="outline" disabled={locked} onClick={() => retry(id)}>
                Retry preview
              </Button>
            </div>
          ) : (
            <p className="text-sm">{locked ? "Preview paused" : "Preparing preview…"}</p>
          )}
        </div>
        <div className="mt-2 flex items-center justify-center gap-4 text-sm">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous page"
            disabled={locked || page === 1}
            onClick={() => onPage(page - 1)}
          >
            <ChevronLeft />
          </Button>
          <span aria-live="polite">
            Page {page} of {count}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next page"
            disabled={locked || page === count}
            onClick={() => onPage(page + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <nav aria-label="Page thumbnails" className="mt-3 flex justify-center gap-1">
        {visible.map((number) => {
          const thumb = thumbnails.get(String(number));
          return (
            <Button
              key={number}
              size="sm"
              variant="ghost"
              className="h-auto w-[18%] max-w-16 flex-col gap-1 border border-transparent p-1 text-xs aria-pressed:border-foreground aria-pressed:bg-muted"
              aria-label={`Page ${number}`}
              aria-pressed={selected ? selected.includes(number) : number === page}
              aria-current={number === page ? "page" : undefined}
              disabled={locked}
              onClick={() => (selected ? onToggle(number) : onPage(number))}
            >
              <span className="flex aspect-[3/4] w-full items-center justify-center">
                {thumb?.state === "ready" && (
                  <img src={thumb.url} alt="" className="max-h-full border" />
                )}
              </span>
              <span className="flex items-center gap-1">
                {selected?.includes(number) && <Check aria-hidden="true" className="size-3" />}
                {number}
              </span>
            </Button>
          );
        })}
      </nav>
    </div>
  );
};

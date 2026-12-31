import { Button, DialogFooter } from "@repo/core-ui";
import type { DocumentEditor } from "./useDocumentSession";
import { Check, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";

export const HomePageSelection = ({
  preview,
  editor,
  onSplit,
}: {
  preview: NonNullable<DocumentEditor["preview"]>;
  editor: DocumentEditor;
  onSplit: (pages: readonly number[]) => void;
}) => {
  const { action, locked, pages, toggle, choose } = editor;
  const removingAll = action === "remove" && pages.length === preview.count;
  const apply = action === "remove" ? editor.removePages : editor.extractPages;
  return (
    <>
      <HomePreview preview={preview} locked={locked} selection={{ pages, toggle }} />
      <p aria-live="polite" className="max-h-20 overflow-auto text-sm">
        {action === "remove" ? "Remove" : "Keep only"}: {pages.join(", ") || "No pages selected"}
      </p>
      {removingAll && <p>Keep at least one page.</p>}
      {!locked && (
        <DialogFooter>
          {action === "selected" && (
            <Button className="mr-auto px-0 text-sm" variant="link" onClick={() => onSplit(pages)}>
              More split options
            </Button>
          )}
          <Button variant="outline" onClick={() => choose(null)}>
            Cancel
          </Button>
          <Button disabled={!pages.length || removingAll} onClick={() => void apply(pages)}>
            Apply
          </Button>
        </DialogFooter>
      )}
    </>
  );
};

export const HomePreview = ({
  preview,
  selection,
  locked,
}: {
  preview: NonNullable<DocumentEditor["preview"]>;
  locked: boolean;
  selection?: { pages: readonly number[]; toggle: (page: number) => void };
}) => {
  const { count, page, setPage: onPage, zoom, image, thumbnails } = preview;
  return (
    <div className="min-w-0">
      <div className="rounded-lg border bg-muted/50 p-3">
        <div
          role="group"
          aria-label="Preview zoom"
          className="mb-2 flex items-center justify-end gap-1"
        >
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom out"
            title="Zoom out"
            disabled={locked || !preview.zoomOut}
            onClick={() => preview.zoomOut?.()}
          >
            <ZoomOut />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="min-w-20 text-sm tabular-nums"
            aria-label="Fit page"
            title="Fit page"
            disabled={locked}
            onClick={preview.fit}
          >
            <span aria-live="polite">{zoom === 100 ? "Fit page" : `${zoom}%`}</span>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom in"
            title="Zoom in"
            disabled={locked || !preview.zoomIn}
            onClick={() => preview.zoomIn?.()}
          >
            <ZoomIn />
          </Button>
        </div>
        <div
          key={page}
          role="region"
          aria-label="Page preview"
          tabIndex={zoom > 100 ? 0 : -1}
          className={`flex min-w-0 overflow-auto focus-visible:ring-2 focus-visible:ring-ring ${selection ? "h-[28dvh]" : "h-[min(52dvh,42rem)]"}`}
        >
          {image?.state === "ready" ? (
            <img
              src={image.url}
              alt={`Preview of page ${page}`}
              className="m-auto flex-none border shadow-sm"
              style={{ maxWidth: `${zoom}%`, maxHeight: `${zoom}%` }}
            />
          ) : image?.state === "error" ? (
            <div className="m-auto space-y-2 text-center text-sm">
              <p>{image.message}</p>
              <Button variant="outline" disabled={locked} onClick={preview.retry}>
                Retry preview
              </Button>
            </div>
          ) : (
            <p className="m-auto text-sm">{locked ? "Preview paused" : "Preparing preview…"}</p>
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
        {thumbnails.map(({ number, image: thumb }) => {
          return (
            <Button
              key={number}
              size="sm"
              variant="ghost"
              className="h-auto w-[18%] max-w-16 flex-col gap-1 border border-transparent p-1 text-xs aria-pressed:border-foreground aria-pressed:bg-muted"
              aria-label={`Page ${number}`}
              aria-pressed={selection ? selection.pages.includes(number) : number === page}
              aria-current={number === page ? "page" : undefined}
              disabled={locked}
              onClick={() => (selection ? selection.toggle(number) : onPage(number))}
            >
              <span className="flex aspect-[3/4] w-full items-center justify-center">
                {thumb?.state === "ready" && (
                  <img src={thumb.url} alt="" className="max-h-full border" />
                )}
              </span>
              <span className="flex items-center gap-1">
                {selection?.pages.includes(number) && (
                  <Check aria-hidden="true" className="size-3" />
                )}
                {number}
              </span>
            </Button>
          );
        })}
      </nav>
    </div>
  );
};

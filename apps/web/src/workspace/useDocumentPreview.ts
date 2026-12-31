import { formPreviewSources, renderPdfPagePreview } from "./previewRenderers";
import { pdfLimits } from "./resourcePolicy";
import type { useInputDraft } from "./useInputDraft";
import { usePreviews } from "./usePreviews";

const renderPage = async (file: File, signal: AbortSignal, key: string) => {
  const [, kind, number] = key.split(":");
  if (!number) {
    throw new Error("No page was selected for preview.");
  }
  if (kind === "thumb") {
    return renderPdfPagePreview(file, signal, number);
  }
  const { previewPdfPage } = await import("@repo/pdf-engine/preview");
  return (
    await previewPdfPage(
      file,
      signal,
      Number(number),
      { inputBytes: pdfLimits.perInputBytes },
      2048,
    )
  ).blob;
};

export const useDocumentPreview = (
  draft: ReturnType<typeof useInputDraft>,
  active: boolean,
  locked: boolean,
  view: { page: number; zoom: number; fitWidth: boolean },
  update: (change: Partial<typeof view>) => void,
) => {
  const input = active && draft.ready ? draft.inputs[0] : undefined;
  const count = input ? draft.pageCount : 0;
  const page = Math.min(view.page, count);
  const start = Math.max(1, Math.min(page - 2, count - 4));
  const visible = Array.from({ length: Math.min(count, 5) }, (_, i) => start + i);
  // A version change must invalidate both the large page and cached thumbnails.
  const key = `${input?.id}:page:${page}`;
  const thumb = (number: number) => `${input?.id}:thumb:${number}`;
  const { thumbnails, retry } = usePreviews(
    input ? [key, ...visible.map(thumb)] : [],
    draft.files.get,
    locked,
    renderPage,
    input?.id,
    input ? formPreviewSources([input]) : [],
  );
  if (!input) {
    return null;
  }
  const { zoom } = view;
  return {
    id: input.id,
    size: input.size,
    count,
    page,
    zoom,
    zoomLabel: zoom === 100 ? (view.fitWidth ? "Fit width" : "Fit page") : `${zoom}%`,
    fitWidth: view.fitWidth,
    image: thumbnails.get(key),
    retry: () => retry(key),
    thumbnails: visible.map((number) => ({ number, image: thumbnails.get(thumb(number)) })),
    setPage: (number: number) => update({ page: Math.max(1, Math.min(number, count)) }),
    zoomIn: zoom < 300 ? () => update({ zoom: zoom + 25 }) : null,
    zoomOut:
      zoom > 100
        ? () => update({ zoom: zoom - 25 })
        : view.fitWidth
          ? () => update({ fitWidth: false })
          : null,
    fit: () => update({ zoom: 100, fitWidth: false }),
    width: () => update({ zoom: 100, fitWidth: true }),
  };
};

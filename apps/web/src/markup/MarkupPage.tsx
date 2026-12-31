import { Button, cn } from "@repo/core-ui";
import type { MarkupGeometry, MarkupObject, MarkupPoint } from "@repo/pdf-engine";
import { useMarkupPage } from "./useMarkupPage";
import { usePageGestures } from "./usePageGestures";
import type { MarkupTool } from "./usePageGestures";
import { MarkupObjects } from "./MarkupObjects";
import { useMarkupViewport } from "./useMarkupViewport";
import { MarkupSelection } from "./MarkupSelection";

export type MarkupZoom = "page" | "width" | number;
export const MarkupPage = ({
  file,
  page,
  geometry,
  zoom,
  tool,
  objects,
  selectedId,
  fontBytes,
  disabled,
  viewDisabled,
  paused,
  onSelect,
  onAdd,
  onUpdate,
  onNote,
  onBusy,
  color,
  onEditNote,
  onError,
  onZoom,
}: {
  file: File;
  page: number;
  geometry: MarkupGeometry;
  zoom: MarkupZoom;
  tool: MarkupTool;
  objects: readonly MarkupObject[];
  selectedId: string | null;
  fontBytes?: Uint8Array;
  disabled: boolean;
  viewDisabled: boolean;
  paused: boolean;
  onSelect: (id: string | null) => void;
  onAdd: (object: MarkupObject) => void;
  onUpdate: (object: MarkupObject) => void;
  onNote: (position: MarkupPoint) => void;
  onBusy: (busy: boolean) => void;
  color: string;
  onEditNote: (object: MarkupObject & { kind: "note" }) => void;
  onError: (message: string) => void;
  onZoom: (zoom: number) => void;
}) => {
  const { preview, retry } = useMarkupPage(file, page, geometry, paused);
  const draw = usePageGestures({
    page,
    geometry,
    tool,
    objects,
    selectedId,
    disabled: disabled || preview.state !== "ready",
    onSelect,
    onAdd,
    onUpdate,
    onNote,
    onBusy,
    color,
    onError,
  });
  const enabled = preview.state === "ready" && !viewDisabled && !paused;
  const panMode =
    disabled || tool === "hand" ? "hand" : tool === "select" ? "select" : "background";
  const { container, canvas, scale, panning } = useMarkupViewport({
    geometry,
    zoom,
    enabled,
    busy: Boolean(draw.gesture),
    onZoom,
    panMode,
    onBusy,
    onDeselect: () => onSelect(null),
  });
  return (
    <>
      <div
        ref={container}
        className={cn(
          "mt-4 h-[min(65dvh,700px)] min-h-80 touch-none overflow-auto overscroll-contain rounded-md border bg-muted p-4 [overflow-anchor:none]",
          enabled && !draw.gesture && (panning ? "cursor-grabbing" : "cursor-grab"),
        )}
      >
        {preview.state === "error" ? (
          <div className="p-4">
            <p role="alert" className="mb-4 text-destructive">
              {preview.message}
            </p>
            <Button variant="outline" disabled={paused} onClick={retry}>
              Retry page preview
            </Button>
          </div>
        ) : preview.state === "loading" ? (
          <p role="status" className="p-4">
            Rendering this page locally…
          </p>
        ) : (
          <div
            ref={canvas}
            role="button"
            aria-roledescription="markup canvas"
            aria-label={`PDF markup canvas, page ${page}`}
            tabIndex={0}
            aria-describedby="markup-canvas-help"
            className={cn(
              "relative mx-auto touch-none bg-white shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
              !enabled
                ? "cursor-default"
                : panning
                  ? "cursor-grabbing"
                  : panMode === "hand" || tool === "select"
                    ? "cursor-grab"
                    : tool === "note"
                      ? "cursor-text"
                      : "cursor-crosshair",
              tool === "select" && !disabled && !panning && "[&_[data-markup-id]]:cursor-move",
            )}
            style={{ width: geometry.width * scale, height: geometry.height * scale }}
            {...draw.handlers}
            onDoubleClick={(event) => {
              if (disabled || tool !== "select" || !fontBytes) {
                return;
              }
              const mark = document
                .elementFromPoint(event.clientX, event.clientY)
                ?.closest("[data-markup-id]");
              const object = objects.find(
                (item) => item.id === mark?.getAttribute("data-markup-id"),
              );
              if (object?.kind === "note") {
                onEditNote(object);
              }
            }}
          >
            <img
              src={preview.url}
              alt={`Original PDF page ${page}`}
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
            <MarkupObjects
              objects={draw.overlay}
              draft={draw.draft}
              geometry={geometry}
              scale={scale}
              fontBytes={fontBytes}
            />
            <svg
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              className="absolute inset-0 h-full w-full overflow-visible"
              aria-hidden="true"
            >
              {draw.overlay.map((object) => (
                <g
                  key={object.id}
                  data-markup-id={object.id}
                  transform={`translate(${object.x} ${object.y})`}
                >
                  <rect
                    width={object.width}
                    height={object.height}
                    fill="transparent"
                    stroke={selectedId === object.id && tool === "select" ? "#205b49" : "none"}
                    strokeDasharray="4 3"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ))}
              {tool === "select" && !disabled && !panning && (
                <MarkupSelection
                  object={draw.overlay.find((object) => object.id === selectedId)}
                  scale={scale}
                />
              )}
              {tool !== "select" && tool !== "hand" && tool !== "note" && !disabled && (
                <circle cx={draw.cursor.x} cy={draw.cursor.y} r={3} fill="none" stroke="#205b49" />
              )}
            </svg>
          </div>
        )}
      </div>
      <p id="markup-canvas-help" className="mt-3 text-sm text-muted-foreground">
        Scroll to zoom at your pointer. In Select, drag empty space to pan; Tools / Hand drags
        anywhere.{" "}
        {disabled && enabled
          ? "Read-only preview: drag to pan. Choose Edit markup to make changes."
          : tool === "ink"
            ? "Drag to draw. Keyboard: focus the page, arrows move the cursor, Space starts/ends a stroke."
            : tool === "hand"
              ? "Arrow keys pan; Shift + arrows pan farther. Dragging never moves your marks."
              : tool !== "note" && tool !== "select"
                ? "Drag to draw, or use arrows to position the cursor and Space to start and finish."
                : tool === "note"
                  ? "Click the page or place a centered note."
                  : "Double-click a text box to edit it. Drag a mark to move it, or drag a corner to resize. Smaller / Bigger also resize selected shapes. Arrow keys nudge 1 point; Shift + arrows nudge 10. Move / size gives exact placement."}{" "}
        Escape cancels an unfinished edit.
      </p>
    </>
  );
};

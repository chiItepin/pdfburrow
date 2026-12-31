import type { MarkupGeometry, MarkupObject, MarkupPoint } from "@repo/pdf-engine";
import { strokeObject } from "@repo/pdf-engine/markup-layout";
import { markupCornerPosition, resizeMarkupAtCorner } from "./markupResize";
import type { MarkupResizeCorner, ResizableMarkup } from "./markupResize";

export const getMarkupPoint = (
  geometry: MarkupGeometry,
  bounds: Readonly<{ left: number; top: number; width: number; height: number }>,
  position: MarkupPoint,
): MarkupPoint => ({
  x: Math.max(
    1,
    Math.min(geometry.width - 1, ((position.x - bounds.left) * geometry.width) / bounds.width),
  ),
  y: Math.max(
    1,
    Math.min(geometry.height - 1, ((position.y - bounds.top) * geometry.height) / bounds.height),
  ),
});

export type ShapeTool = "highlight" | "rectangle" | "ellipse" | "line" | "arrow";
type Drawing =
  | { kind: "ink"; points: readonly MarkupPoint[]; pointerId: number | null }
  | {
      kind: "shape";
      tool: ShapeTool;
      start: MarkupPoint;
      end: MarkupPoint;
      pointerId: number | null;
    };

export const drawingObject = (
  drawing: Drawing,
  id: string,
  page: number,
  geometry: MarkupGeometry,
  color: string,
): MarkupObject => {
  if (drawing.kind === "ink") {
    return { ...strokeObject("ink", [drawing.points], id, page), color };
  }
  const { start, end, tool } = drawing;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (tool === "line" || tool === "arrow") {
    const strokes = [[start, end]];
    if (tool === "arrow") {
      const angle = Math.atan2(dy, dx);
      const length = Math.min(12, Math.hypot(dx, dy) * 0.4);
      const wing = (offset: number) => ({
        x: Math.max(1, Math.min(geometry.width - 1, end.x - length * Math.cos(angle + offset))),
        y: Math.max(1, Math.min(geometry.height - 1, end.y - length * Math.sin(angle + offset))),
      });
      strokes.push([wing(-0.5), end, wing(0.5)]);
    }
    return { ...strokeObject(tool, strokes, id, page), color };
  }
  const box = {
    id,
    page,
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.max(1, Math.abs(dx)),
    height: Math.max(1, Math.abs(dy)),
  };
  return tool === "highlight" ? { ...box, kind: tool } : { ...box, kind: tool, color };
};

export type MarkupGesture =
  | Drawing
  | {
      kind: "move";
      start: MarkupPoint;
      original: MarkupObject;
      candidate: MarkupObject;
      pointerId: number | null;
    }
  | {
      kind: "resize";
      start: MarkupPoint;
      corner: MarkupResizeCorner;
      original: ResizableMarkup;
      candidate: MarkupObject;
      pointerId: number;
    };

export const moveMarkupGesture = (
  gesture: MarkupGesture,
  position: MarkupPoint,
  page: MarkupGeometry,
): MarkupGesture => {
  if (gesture.kind === "ink") {
    return { ...gesture, points: [...gesture.points, position] };
  }
  if (gesture.kind === "shape") {
    return { ...gesture, end: position };
  }
  if (gesture.kind === "resize") {
    const corner = markupCornerPosition(gesture.original, gesture.corner);
    return {
      ...gesture,
      candidate: resizeMarkupAtCorner(
        gesture.original,
        gesture.corner,
        {
          x: corner.x + position.x - gesture.start.x,
          y: corner.y + position.y - gesture.start.y,
        },
        page,
      ),
    };
  }
  return {
    ...gesture,
    candidate: {
      ...gesture.original,
      x: Math.max(
        0,
        Math.min(
          page.width - gesture.original.width,
          gesture.original.x + position.x - gesture.start.x,
        ),
      ),
      y: Math.max(
        0,
        Math.min(
          page.height - gesture.original.height,
          gesture.original.y + position.y - gesture.start.y,
        ),
      ),
    },
  };
};

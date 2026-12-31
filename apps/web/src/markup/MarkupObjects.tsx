import { useLayoutEffect, useRef } from "react";
import { Ellipse, FabricObject, Polyline, Rect, StaticCanvas } from "fabric";
import type { MarkupGeometry, MarkupObject } from "@repo/pdf-engine";
import { layoutNote } from "@repo/pdf-engine/markup-layout";

const createObjects = (mark: MarkupObject, fontBytes?: Uint8Array): FabricObject[] => {
  const { x, y, width, height } = mark;
  const position = {
    left: x,
    top: y,
    originX: "left",
    originY: "top",
    objectCaching: false,
  } as const;
  if (mark.kind === "highlight") {
    return [new Rect({ ...position, width, height, strokeWidth: 0, fill: "yellow", opacity: 0.3 })];
  }
  if (mark.kind === "note") {
    if (!fontBytes) {
      return [];
    }
    const { ascent, glyphPositions } = layoutNote(mark.text, width, fontBytes);
    const glyphs = glyphPositions();
    const text = new FabricObject({ ...position, width, height, strokeWidth: 0 });
    // WebKit rounds canvas advances. Position glyphs from the same font metrics as PDF export.
    text._render = (context) => {
      context.font = '12px "PDFBurrow Notes"';
      context.fillStyle = "black";
      glyphs.forEach((line, index) => {
        for (const glyph of line) {
          context.fillText(
            glyph.character,
            glyph.x - width / 2,
            ascent + index * 14.4 - height / 2,
          );
        }
      });
    };
    return [text];
  }
  if ("strokes" in mark) {
    return mark.strokes.map((stroke) => {
      const points = stroke.map((point) => ({ x: x + point.x, y: y + point.y }));
      const first = points[0];
      if (first && points.length === 1) {
        points.push({ x: first.x + 0.001, y: first.y });
      }
      return new Polyline(points, {
        objectCaching: false,
        stroke: mark.color ?? "black",
        strokeWidth: mark.strokeWidth,
        strokeLineCap: "round",
        strokeLineJoin: "round",
        fill: null,
      });
    });
  }
  const strokeWidth = Math.min(2, width / 2, height / 2);
  const options = { ...position, strokeWidth, stroke: mark.color, fill: null };
  return [
    mark.kind === "ellipse"
      ? new Ellipse({ ...options, rx: (width - strokeWidth) / 2, ry: (height - strokeWidth) / 2 })
      : new Rect({ ...options, width: width - strokeWidth, height: height - strokeWidth }),
  ];
};

export const MarkupObjects = ({
  objects,
  draft,
  geometry,
  scale,
  fontBytes,
}: {
  objects: readonly MarkupObject[];
  draft?: MarkupObject;
  geometry: MarkupGeometry;
  scale: number;
  fontBytes?: Uint8Array;
}) => {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<StaticCanvas | null>(null);
  const cache = useRef(new WeakMap<MarkupObject, FabricObject[]>());
  useLayoutEffect(() => {
    const element = document.createElement("canvas");
    const canvas = new StaticCanvas(element, {
      enableRetinaScaling: false,
      renderOnAddRemove: false,
    });
    host.current?.append(element);
    scene.current = canvas;
    cache.current = new WeakMap();
    return () => {
      scene.current = null;
      element.remove();
      void canvas.dispose();
    };
  }, []);
  useLayoutEffect(() => {
    const canvas = scene.current;
    if (!canvas) {
      return;
    }
    const { width, height } = geometry;
    // Bound backing memory independently of PDF dimensions and display zoom.
    const ratio = Math.min(scale * window.devicePixelRatio, 4096 / Math.max(width, height));
    canvas.setDimensions({ width: Math.ceil(width * ratio), height: Math.ceil(height * ratio) });
    canvas.setDimensions({ width: "100%", height: "100%" }, { cssOnly: true });
    canvas.setViewportTransform([canvas.width / width, 0, 0, canvas.height / height, 0, 0]);
  }, [geometry, scale]);
  useLayoutEffect(() => {
    const canvas = scene.current;
    if (!canvas) {
      return;
    }
    const layers = objects.flatMap((object) => {
      const shapes = cache.current.get(object) ?? createObjects(object, fontBytes);
      if (shapes.length) {
        cache.current.set(object, shapes);
      }
      return shapes;
    });
    if (draft) {
      layers.push(...createObjects(draft));
    }
    // A resize schedules renderAll, but React owns the display list, not Fabric's collection.
    canvas.cancelRequestedRender();
    canvas.renderCanvas(canvas.getContext(), layers);
  }, [objects, draft, fontBytes, geometry, scale]);
  return <div aria-hidden="true" ref={host} className="pointer-events-none absolute inset-0" />;
};

import type { PdfInput } from "@repo/pdf-engine";
import { defaultImageSettings } from "@repo/pdf-engine/image-layout";
import { mergeTask } from "../merge/mergeTask";
import { imageLimits, pdfLimits } from "./resourcePolicy";
import type { DocumentTask } from "./types";

export const documentAccept = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";
export const isImage = (file: File) =>
  file.type === "image/jpeg" || file.type === "image/png" || /\.(?:jpe?g|png)$/i.test(file.name);

export const prepareFiles =
  (files: readonly File[], source?: PdfInput, insertAfter?: number): DocumentTask =>
  async (options) => {
    const first = files[0];
    if (!source && files.length === 1 && first && !isImage(first)) {
      const { validatePdf } = await import("@repo/pdf-engine/merge");
      const result = await validatePdf(
        { id: crypto.randomUUID(), name: first.name, blob: first },
        { ...options, limits: pdfLimits },
      );
      return result.kind === "success"
        ? { kind: "success", value: [{ blob: first, suggestedFilename: first.name }] }
        : result;
    }
    const inputs = files.map((blob) => ({ id: crypto.randomUUID(), name: blob.name, blob }));
    const images = inputs.filter((input) => isImage(input.blob));
    const converted = new Map<string, PdfInput>();
    if (images.length) {
      const { imagesToPdf } = await import("@repo/pdf-engine/images");
      if (options.signal.aborted) {
        return { kind: "cancelled" };
      }
      const result = await imagesToPdf(
        {
          inputs: images.map((input) => ({ ...input, rotation: 0 })),
          settings: { ...defaultImageSettings, grouping: "separate" },
          limits: imageLimits,
        },
        options,
      );
      if (result.kind !== "success") {
        return result;
      }
      if (options.signal.aborted) {
        return { kind: "cancelled" };
      }
      if (result.value.length !== images.length) {
        return {
          kind: "failure",
          code: "worker",
          message: "Image conversion returned an unexpected number of pages.",
        };
      }
      if (!source && inputs.length === 1) {
        return result;
      }
      images.forEach(({ id }, index) => {
        const output = result.value[index]!;
        converted.set(id, { id, blob: output.blob, name: output.suggestedFilename });
      });
    }
    const ordered = inputs.map((input) => converted.get(input.id) ?? input);
    return mergeTask(source ? [source, ...ordered] : ordered, insertAfter)(options);
  };

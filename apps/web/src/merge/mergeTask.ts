import type { PdfInput } from "@repo/pdf-engine";
import type { DocumentTask } from "../workspace/types";
import { pdfLimits } from "../workspace/resourcePolicy";

export const mergeTask =
  (inputs: readonly PdfInput[], insertAfter?: number): DocumentTask =>
  async (options) => {
    const { mergePdfs } = await import("@repo/pdf-engine/merge");
    const result = await mergePdfs(
      { inputs, limits: pdfLimits, ...(insertAfter === undefined ? {} : { insertAfter }) },
      options,
    );
    return result.kind === "success" ? { kind: "success", value: [result.value] } : result;
  };

import { EncryptedPDFError, PDFDocument } from "pdf-lib";
import { preparePdfDocument } from "./preparePdfDocument.ts";
import type { FormHandling } from "./preparePdfDocument.ts";
import { copyPdfPages } from "./copyPdfPages.ts";
import { PdfError } from "./pdfError.ts";
import { pdfStem } from "./pdfFilename.ts";
import { enforceLimit } from "./resourceLimits.ts";
import type { MergeRequest, PdfInfo, PdfInput, PdfLimits, PdfOutput, PdfProgress } from "./types";

export { enforceLimit } from "./resourceLimits.ts";

const validateInputLimits = (inputs: readonly PdfInput[], limits: PdfLimits) => {
  if (!inputs.length) {
    throw new PdfError("invalid", "Add at least one PDF.");
  }
  enforceLimit(inputs.length, limits.inputCount, "Input count", "Remove some files.");
  enforceLimit(
    inputs.reduce((sum, input) => sum + input.blob.size, 0),
    limits.totalInputBytes,
    "Total input bytes",
    "Remove files or prepare smaller copies externally.",
  );
  for (const input of inputs) {
    enforceLimit(
      input.blob.size,
      limits.perInputBytes,
      `${input.name}: input bytes`,
      "Prepare a smaller source copy externally.",
    );
  }
};

export const loadValidatedPdf = async (
  input: PdfInput,
  limits: PdfLimits,
  formHandling: FormHandling = "preserve",
) => {
  validateInputLimits([input], limits);
  const header = new Uint8Array(await input.blob.slice(0, 1024).arrayBuffer());
  if (!new TextDecoder("latin1").decode(header).includes("%PDF-")) {
    throw new PdfError("invalid", "This file is not a PDF. Choose a valid, unencrypted PDF.");
  }
  try {
    const source = await PDFDocument.load(await input.blob.arrayBuffer(), {
      updateMetadata: false,
      throwOnInvalidObject: true,
    });
    const { document, info } = await preparePdfDocument(source, limits, formHandling);
    enforceLimit(
      info.pageCount,
      limits.totalPages,
      "Page count",
      "Prepare a source with fewer pages.",
    );
    return { document, info };
  } catch (error) {
    if (error instanceof PdfError) {
      throw error;
    }
    // pdf-lib's ES5 Error subclass does not retain its prototype in every runtime.
    if (
      error instanceof EncryptedPDFError ||
      (error instanceof Error && error.message === new EncryptedPDFError().message)
    ) {
      throw new PdfError(
        "unsupported",
        "Encrypted PDFs are not supported, even without an opening password. Use an unencrypted source copy.",
      );
    }
    throw new PdfError(
      "invalid",
      "The PDF could not pass structural validation. Export a new copy using another PDF tool.",
    );
  }
};

export const inspectPdf = async (input: PdfInput, limits: PdfLimits = {}): Promise<PdfInfo> =>
  (await loadValidatedPdf(input, limits)).info;

export const preparePdfCopy = async (
  input: PdfInput,
  limits: PdfLimits = {},
): Promise<PdfOutput> => {
  const { document } = await loadValidatedPdf(input, limits);
  const bytes = await document.save();
  enforceLimit(
    bytes.byteLength,
    limits.outputBytes,
    "Prepared PDF bytes",
    "Use a smaller source PDF.",
  );
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
    suggestedFilename: `${pdfStem(input.name)}-prepared.pdf`,
  };
};

export const mergedFilename = (name: string): string => `${pdfStem(name)}-merged.pdf`;

export const mergeDocuments = async (
  request: MergeRequest,
  progress: (value: PdfProgress) => void,
): Promise<PdfOutput> => {
  const limits = request.limits ?? {};
  validateInputLimits(request.inputs, limits);
  const firstInput = request.inputs[0];
  if (!firstInput) {
    throw new PdfError("invalid", "Add at least one PDF.");
  }
  const output = await PDFDocument.create();
  let pages = 0;
  let insertion = request.insertAfter;
  for (const [index, input] of request.inputs.entries()) {
    progress({ phase: "validating", completed: index, total: request.inputs.length });
    try {
      const { document, info } = await loadValidatedPdf(input, limits);
      if (
        index === 0 &&
        insertion !== undefined &&
        (!Number.isInteger(insertion) || insertion < 0 || insertion > info.pageCount)
      ) {
        throw new PdfError("invalid", "Choose an insertion point within the first PDF.");
      }
      pages += info.pageCount;
      enforceLimit(pages, limits.totalPages, "Total pages", "Remove some input files.");
      const copiedPages = await copyPdfPages(document, output, document.getPageIndices());
      for (const copied of copiedPages) {
        if (index > 0 && insertion !== undefined) {
          output.insertPage(insertion, copied);
          insertion++;
        } else {
          output.addPage(copied);
        }
        progress({ phase: "copying", completed: output.getPageCount(), total: pages });
      }
    } catch (error) {
      if (error instanceof PdfError) {
        throw new PdfError(error.code, `${input.name}: ${error.message}`);
      }
      throw new PdfError(
        "generation",
        `${input.name}: pages could not be copied. Try a newly exported source copy.`,
      );
    }
  }
  progress({ phase: "saving", completed: pages, total: pages });
  const bytes = await output.save();
  enforceLimit(bytes.byteLength, limits.outputBytes, "Output bytes", "Remove some input files.");
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
    suggestedFilename: mergedFilename(firstInput.name),
  };
};

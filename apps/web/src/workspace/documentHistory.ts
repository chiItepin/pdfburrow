import { createOutputStore } from "./outputStore";
import { pdfLimits } from "./resourcePolicy";
import type { HandoffResult } from "./types";

export const createDocumentHistory = () => {
  const downloads = createOutputStore();
  let versions: File[] = [];
  let index = 0;

  const current = () => versions[index];
  const describe = () => ({
    name: current()?.name || (versions.length ? "Unnamed PDF" : ""),
    undoCount: index,
    canRedo: index + 1 < versions.length,
  });
  const clear = () => {
    downloads.clear();
    versions = [];
    index = 0;
  };
  const restore = (
    intent: "undo" | "redo" | "reset",
    receive: (file: File) => HandoffResult,
  ): HandoffResult => {
    const next = intent === "reset" ? 0 : index + (intent === "undo" ? -1 : 1);
    const file = versions[next];
    if (!file) {
      return { accepted: false, message: "That version is no longer available." };
    }
    const result = receive(file);
    if (result.accepted) {
      downloads.clear();
      index = next;
    }
    return result;
  };
  const commit = (file: File) => {
    downloads.clear();
    versions = versions.slice(0, index + 1);
    versions.push(file);
    // Preserve the original and newest copy when evicting older undo steps.
    let bytes = versions.reduce((sum, item) => sum + item.size, 0);
    while (
      versions.length > 2 &&
      (bytes > pdfLimits.totalInputBytes || versions.length > pdfLimits.inputCount)
    ) {
      bytes -= versions[1]!.size;
      versions.splice(1, 1);
    }
    index = versions.length - 1;
  };
  const download = () => {
    const file = current();
    if (!file) {
      return "Choose a PDF first.";
    }
    try {
      if (!downloads.usage().count) {
        downloads.retain([{ blob: file, suggestedFilename: describe().name }]);
      }
      downloads.requestPdf(0);
      return "";
    } catch {
      return "The download could not be requested. Your PDF is still available.";
    }
  };
  return { current, describe, clear, restore, commit, download };
};

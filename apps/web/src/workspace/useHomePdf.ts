import { useEffect, useRef, useState } from "react";
import type { PdfOutput } from "@repo/pdf-engine";
import type { useDocumentWorkspace } from "./useDocumentWorkspace";
import { createOutputStore } from "./outputStore";
import { useBeforeUnload } from "./useBeforeUnload";
import { fileAdditionError, pdfLimits } from "./resourcePolicy";
import type { HandoffResult } from "./types";

export const useHomePdf = (workspace: ReturnType<typeof useDocumentWorkspace>) => {
  const versions = useRef<File[]>([]);
  const [store] = useState(createOutputStore);
  const [position, setPosition] = useState({ index: 0, last: 0 });
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  useBeforeUnload(Boolean(name));
  useEffect(() => () => store.clear(), [store]);

  const clear = () => {
    store.clear();
    versions.current = [];
    setPosition({ index: 0, last: 0 });
    setName("");
    setError("");
  };
  const show = (index: number) => {
    const file = versions.current[index];
    if (!file) {
      setError("That version is no longer available.");
      return;
    }
    store.clear();
    setName(file.name || "Unnamed PDF");
    setPosition({ index, last: versions.current.length - 1 });
    const result = workspace.receivePdf(file, "merge");
    setError(result.accepted ? "" : result.message);
  };
  const select = (files: FileList) => {
    const pdf = files[0];
    if (files.length !== 1 || !pdf) {
      setError("Choose one PDF file.");
      return;
    }
    const limitError = fileAdditionError({ count: 0, bytes: 0 }, [pdf]);
    if (limitError) {
      setError(limitError);
      return;
    }
    versions.current = [pdf];
    show(0);
  };
  const handoff = (send: (pdf: File) => HandoffResult) => {
    const file = versions.current[position.index];
    if (!file) {
      setError("Choose a PDF first.");
      return;
    }
    const result = send(file);
    setError(result.accepted ? "" : result.message);
  };
  const apply = (output: PdfOutput, receive: (file: File) => HandoffResult): HandoffResult => {
    const file = new File([output.blob], output.suggestedFilename, { type: "application/pdf" });
    const error = fileAdditionError({ count: 0, bytes: 0 }, [file]);
    if (error) {
      return { accepted: false, message: error };
    }
    const result = receive(file);
    if (!result.accepted) {
      return result;
    }
    const next = [...versions.current.slice(0, position.index + 1), file];
    // Keep the original and newest copy even when older undo steps must be evicted.
    let bytes = next.reduce((sum, item) => sum + item.size, 0);
    while (
      next.length > 2 &&
      (bytes > pdfLimits.totalInputBytes || next.length > pdfLimits.inputCount)
    ) {
      bytes -= next[1]!.size;
      next.splice(1, 1);
    }
    store.clear();
    versions.current = next;
    setPosition({ index: next.length - 1, last: next.length - 1 });
    setName(file.name);
    setError("");
    return result;
  };
  const download = () => {
    const file = versions.current[position.index];
    if (!file) {
      return;
    }
    try {
      if (!store.usage().count) {
        store.retain([{ blob: file, suggestedFilename: name }]);
      }
      store.requestPdf(0);
      setError("");
    } catch {
      setError("The download could not be requested. Your PDF is still available.");
    }
  };
  return {
    selection: {
      name,
      error,
      select,
      position,
      show,
      download,
      clear: () => {
        clear();
        workspace.discardForNavigation();
      },
      apply: (output: PdfOutput) =>
        apply(output, (file) => workspace.draft.replaceFile(file, "pdf")),
    },
    handoff,
    apply,
    clear,
  };
};

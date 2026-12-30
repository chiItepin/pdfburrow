import { useRef, useState } from "react";
import { useBeforeUnload } from "./useBeforeUnload";
import { fileAdditionError } from "./resourcePolicy";
import type { HandoffResult } from "./types";

export const useHomePdf = () => {
  const file = useRef<File | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  useBeforeUnload(Boolean(name));

  const clear = () => {
    file.current = null;
    setName("");
    setError("");
  };
  const select = (files: FileList) => {
    const pdf = files[0];
    if (files.length !== 1 || !pdf || !/\.pdf$/i.test(pdf.name)) {
      setError("Choose one PDF file.");
      return;
    }
    const limitError = fileAdditionError({ count: 0, bytes: 0 }, [pdf]);
    if (limitError) {
      setError(limitError);
      return;
    }
    file.current = pdf;
    setName(pdf.name);
    setError("");
  };
  const handoff = (send: (pdf: File) => HandoffResult) => {
    if (!file.current) {
      setError("Choose a PDF first.");
      return;
    }
    const result = send(file.current);
    if (result.accepted) {
      clear();
    } else {
      setError(result.message);
    }
  };
  return { selection: { name, error, select, clear }, handoff };
};

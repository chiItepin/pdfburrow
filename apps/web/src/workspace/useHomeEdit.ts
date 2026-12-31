import { useState } from "react";
import { mergeTask } from "../merge/mergeTask";
import { fileAdditionError, pdfLimits } from "./resourcePolicy";
import type { useDocumentWorkspace } from "./useDocumentWorkspace";
import type { useHomePdf } from "./useHomePdf";

export const useHomeEdit = (
  home: ReturnType<typeof useHomePdf>["selection"],
  workspace: ReturnType<typeof useDocumentWorkspace>,
) => {
  const { draft, execution } = workspace;
  const { job, locked } = execution;
  const input = draft.inputs[0];
  const [current, setPage] = useState(1);
  const page = Math.min(current, draft.pageCount);
  const [action, setAction] = useState<"add" | "remove" | "selected" | null>(null);
  const [pages, setPages] = useState<number[]>([]);
  const [error, setError] = useState("");
  const choose = (next: typeof action) => {
    setAction(next);
    setPages(next === "selected" || next === "remove" ? [page] : []);
    setError("");
    execution.editDraft();
  };
  const toggle = (number: number) => {
    setPages((current) =>
      current.includes(number)
        ? current.filter((value) => value !== number)
        : [...current, number].sort((a, b) => a - b),
    );
    setPage(number);
  };
  const show = (version: number) => {
    setAction(null);
    setError("");
    home.show(version);
  };
  const edit = async (added: File[] = [], insertAfter = draft.pageCount) => {
    if (!input || !draft.ready || locked || !action) {
      return;
    }
    const blob = draft.files.get(input.id);
    if (!blob) {
      setError("The working PDF is unavailable. Reopen the original file.");
      return;
    }
    const limit = fileAdditionError(draft.files.usage(), added);
    if (limit) {
      setError(limit);
      return;
    }
    setError("");
    const source = { id: input.id, name: input.name, blob };
    const applied = await execution.start(
      async (options) => {
        if (action === "add") {
          const inputs = added.map((file) => ({
            id: crypto.randomUUID(),
            name: file.name,
            blob: file,
          }));
          return mergeTask([source, ...inputs], insertAfter)(options);
        }
        const { splitPdf } = await import("@repo/pdf-engine/split");
        return splitPdf(
          { input: source, selection: { mode: action, pages }, limits: pdfLimits },
          options,
        );
      },
      { apply: home.apply },
    );
    if (applied) {
      setAction(null);
      setPage(
        action === "add"
          ? insertAfter + 1
          : action === "selected"
            ? 1
            : Math.min(pages[0] ?? page, draft.pageCount - pages.length),
      );
    }
  };
  const problem =
    home.error ||
    error ||
    (job.phase === "error" ? job.message : "") ||
    (input?.status === "error" ? input.message : draft.resourceError);
  return { page, setPage, show, edit, action, choose, pages, toggle, problem };
};

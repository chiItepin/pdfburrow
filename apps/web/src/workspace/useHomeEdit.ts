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
  const [action, setAction] = useState<"remove" | "selected" | null>(null);
  const [error, setError] = useState("");
  const show = (version: number) => {
    setAction(null);
    setError("");
    home.show(version);
  };
  const edit = async (append?: File) => {
    if (!input || !draft.ready || locked || (!append && !action)) {
      return;
    }
    const blob = draft.files.get(input.id);
    if (!blob) {
      setError("The working PDF is unavailable. Reopen the original file.");
      return;
    }
    const limit = append && fileAdditionError(draft.files.usage(), [append]);
    if (limit) {
      setError(limit);
      return;
    }
    setError("");
    const source = { id: input.id, name: input.name, blob };
    const applied = await execution.start(
      async (options) => {
        if (append) {
          return mergeTask([source, { id: crypto.randomUUID(), name: append.name, blob: append }])(
            options,
          );
        }
        if (!action) {
          throw new Error("Choose a page action.");
        }
        const { splitPdf } = await import("@repo/pdf-engine/split");
        return splitPdf(
          { input: source, selection: { mode: action, pages: [page] }, limits: pdfLimits },
          options,
        );
      },
      { apply: home.apply },
    );
    if (applied) {
      setAction(null);
      setPage(
        append
          ? draft.pageCount + 1
          : action === "selected"
            ? 1
            : Math.min(page, draft.pageCount - 1),
      );
    }
  };
  const problem =
    home.error ||
    error ||
    (job.phase === "error" ? job.message : "") ||
    (input?.status === "error" ? input.message : draft.resourceError);
  return { page, setPage, show, edit, action, setAction, problem };
};

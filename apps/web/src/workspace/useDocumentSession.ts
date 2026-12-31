import { useEffect, useState } from "react";
import { createStore, useStore } from "zustand";
import type { PdfOutput } from "@repo/pdf-engine";
import { isImage, prepareFiles } from "./documentFiles";
import type { usePersonalSeal } from "../seal/usePersonalSeal";
import { createDocumentHistory } from "./documentHistory";
import { useDocumentPreview } from "./useDocumentPreview";
import { fileAdditionError, pdfLimits } from "./resourcePolicy";
import type { ToolRoute } from "./routes";
import type { DocumentTask, HandoffResult } from "./types";
import { useBeforeUnload } from "./useBeforeUnload";
import type { useDocumentWorkspace } from "./useDocumentWorkspace";

type Action = "add" | "selected" | "remove";
const idle: { action: Action | null; pages: readonly number[]; error: string } = {
  action: null,
  pages: [],
  error: "",
};

const createSession = () => {
  const history = createDocumentHistory();
  const initial = {
    ...idle,
    document: history.describe(),
    page: 1,
    zoom: 100,
    fitWidth: false,
  };
  const store = createStore(() => initial);
  const clear = () => {
    history.clear();
    store.setState(initial);
  };
  return { history, store, clear };
};

export const useDocumentSession = (
  workspace: ReturnType<typeof useDocumentWorkspace>,
  seal: ReturnType<typeof usePersonalSeal>,
  route: ToolRoute,
) => {
  const [{ history, store, clear }] = useState(createSession);
  const { document, page: current, zoom, fitWidth, action, pages, error } = useStore(store);
  const [splitSelection, setSplitSelection] = useState<{
    id: string;
    pages: readonly number[];
  } | null>(null);
  const { draft, execution } = workspace;
  const { job, downloads } = execution;
  const input = draft.inputs[0];
  const locked = execution.locked || workspace.interactionLocked || seal.busy;
  const view = useDocumentPreview(
    draft,
    route === "home" && Boolean(document.name),
    locked,
    { page: current, zoom, fitWidth },
    store.setState,
  );
  useBeforeUnload(Boolean(document.name));
  useEffect(() => clear, [clear]);

  const report = (result: HandoffResult) => {
    store.setState({ error: result.accepted ? "" : result.message });
  };
  const preview = (file: File) => workspace.receivePdf(file, "merge");
  const open = (files: FileList) => {
    if (locked) {
      return;
    }
    const file = files[0];
    if (!file) {
      store.setState({ error: "Choose a PDF, JPEG or PNG." });
      return;
    }
    const incoming = Array.from(files);
    const limit = fileAdditionError({ count: 0, bytes: 0 }, incoming);
    if (limit) {
      store.setState({ error: limit });
      return;
    }
    store.setState({ error: "" });
    execution.editDraft();
    if (document.name || incoming.length > 1 || isImage(file)) {
      if (!workspace.capable) {
        store.setState({
          error:
            "This browser cannot run the local PDF worker. Try a current browser with local file support.",
        });
        return;
      }
      void execution.start(prepareFiles(incoming), {
        apply: (output) => {
          const pdf = new File([output.blob], output.suggestedFilename, {
            type: "application/pdf",
          });
          const result = draft.replaceFile(pdf, "pdf");
          if (result.accepted) {
            clear();
            history.commit(pdf);
            store.setState({ document: history.describe() });
          }
          return result;
        },
      });
      return;
    }
    clear();
    history.commit(file);
    store.setState({ document: history.describe() });
    report(preview(file));
  };
  const restore = (intent: "undo" | "redo" | "reset") => {
    const result = history.restore(intent, preview);
    if (result.accepted) {
      store.setState({ ...idle, document: history.describe() });
    } else {
      report(result);
    }
  };
  const discard = (destination?: ToolRoute) => {
    workspace.discardForNavigation();
    seal.discard();
    setSplitSelection(null);
    const file = history.current();
    if (destination === "home" && file) {
      store.setState(idle);
      report(preview(file));
    } else {
      clear();
    }
  };
  const apply = (
    output: PdfOutput,
    receive: (file: File) => HandoffResult,
    nextPage = 1,
  ): HandoffResult => {
    const file = new File([output.blob], output.suggestedFilename, { type: "application/pdf" });
    const limit = fileAdditionError({ count: 0, bytes: 0 }, [file]);
    if (limit) {
      return { accepted: false, message: limit };
    }
    const result = receive(file);
    if (result.accepted && history.current()) {
      history.commit(file);
      store.setState({ ...idle, document: history.describe(), page: nextPage });
    }
    return result;
  };
  const receive = (file: File, next: ToolRoute): HandoffResult => {
    if (next === "home") {
      return preview(file);
    }
    if (next === "seal") {
      const result = seal.receivePdf(file);
      if (result.accepted) {
        workspace.discardForNavigation();
      }
      return result;
    }
    if (next === "images" || next === "not-found") {
      return { accepted: false, message: "Choose a tool that accepts PDFs." };
    }
    return workspace.receivePdf(file, next);
  };
  const continueWith = (index: number, next: ToolRoute): HandoffResult => {
    const output = downloads.values()[index];
    if (!output) {
      return { accepted: false, message: "The generated PDF is unavailable." };
    }
    return apply(output, (file) => receive(file, next));
  };
  const handoff = (
    next: ToolRoute,
    selection?: readonly number[],
  ): (() => HandoffResult) | null => {
    if (!document.name || route === next || next === "images" || next === "not-found") {
      return null;
    }
    if (route !== "home") {
      return job.phase === "complete" && !execution.onDemand && downloads.outputs.length === 1
        ? () => continueWith(0, next)
        : null;
    }
    return () => {
      const file = history.current();
      if (!file) {
        return { accepted: false, message: "Choose a PDF first." };
      }
      if (next === "split" && selection && input && draft.ready) {
        setSplitSelection({ id: input.id, pages: selection });
        execution.editDraft();
        store.setState(idle);
        return { accepted: true };
      }
      const result = receive(file, next);
      if (result.accepted) {
        store.setState(idle);
      }
      return result;
    };
  };

  const choose = (next: Action | null) => {
    execution.editDraft();
    store.setState({
      ...idle,
      action: next,
      pages: view && (next === "selected" || next === "remove") ? [view.page] : [],
    });
  };
  const toggle = (number: number) =>
    store.setState((state) => ({
      page: number,
      pages: state.pages.includes(number)
        ? state.pages.filter((value) => value !== number)
        : [...state.pages, number].sort((a, b) => a - b),
    }));
  const run = (task: DocumentTask, nextPage: number) =>
    execution.start(task, {
      apply: (output) => apply(output, (file) => draft.replaceFile(file, "pdf"), nextPage),
    });
  const source = () => {
    const blob = history.current();
    if (!blob || !input || !view || locked) {
      store.setState({ error: "Wait for the working PDF to be ready." });
      return;
    }
    store.setState({ error: "" });
    return { id: input.id, name: input.name, blob };
  };
  const addFiles = async (files: File[], insertAfter: number) => {
    const pdf = source();
    if (!pdf) {
      return;
    }
    const limit = fileAdditionError(draft.files.usage(), files);
    if (limit || !files.length) {
      store.setState({ error: limit || "Choose a PDF, JPEG or PNG to add." });
      return;
    }
    await run(prepareFiles(files, pdf, insertAfter), insertAfter + 1);
  };
  const editPages = async (mode: "remove" | "selected", selection: readonly number[]) => {
    const pdf = source();
    if (!pdf) {
      return;
    }
    const nextPage =
      mode === "selected" ? 1 : Math.min(selection[0] ?? 1, draft.pageCount - selection.length);
    await run(async (options) => {
      const { splitPdf } = await import("@repo/pdf-engine/split");
      return splitPdf(
        { input: pdf, selection: { mode, pages: selection }, limits: pdfLimits },
        options,
      );
    }, nextPage);
  };

  return {
    guard: {
      locked,
      hasWork: Boolean(document.name || draft.inputs.length || seal.hasWork),
      discard,
    },
    handoff,
    continueWith,
    report,
    splitPages: splitSelection && splitSelection.id === input?.id ? splitSelection.pages : [],
    editor: {
      ...document,
      open,
      action,
      pages,
      choose,
      toggle,
      addFiles,
      removePages: (selection: readonly number[]) => editPages("remove", selection),
      extractPages: (selection: readonly number[]) => editPages("selected", selection),
      undo: () => restore("undo"),
      redo: () => restore("redo"),
      reset: () => restore("reset"),
      close: () => discard(),
      download: () => store.setState({ error: history.download() }),
      locked,
      phase: job.phase,
      cancel: execution.cancel,
      error:
        error ||
        (job.phase === "error" ? job.message : "") ||
        (input?.status === "error" ? input.message : draft.resourceError),
      checking: input?.status === "pending",
      warnings: input?.status === "ready" ? input.info.warnings : [],
      retry: input?.status === "error" ? () => draft.retryValidation(input.id) : null,
      preview: view,
    },
  };
};

export type DocumentEditor = ReturnType<typeof useDocumentSession>["editor"];

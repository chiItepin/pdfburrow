import { command, historyCommands, pageCommands } from "./editorCommands";
import type { DocumentEditor } from "./useDocumentSession";
import type { ToolRoute } from "./routes";

export const previewCommands = (
  preview: NonNullable<DocumentEditor["preview"]>,
  locked: boolean,
) => ({
  ...pageCommands(preview.page, preview.count, preview.setPage, locked),
  zoomIn: command("Zoom in", !locked && Boolean(preview.zoomIn), () => preview.zoomIn?.()),
  zoomOut: command("Zoom out", !locked && Boolean(preview.zoomOut), () => preview.zoomOut?.()),
  fit: command("Fit page", !locked, preview.fit),
  width: command("Fit width", !locked, preview.width),
});

export const homeCommands = (
  editor: DocumentEditor,
  actions: {
    open: () => void;
    close: () => void;
    goToPage: () => void;
    navigate: (route: ToolRoute) => void;
  },
) => {
  const { preview, locked, choose } = editor;
  const ready = preview !== null && !locked;
  const multiple = ready && preview.count > 1;
  return {
    file: {
      open: command("Open file...", !locked, actions.open),
      download: command("Download PDF", ready, editor.download),
      close: command("Close document", !locked, actions.close),
    },
    edit: {
      ...historyCommands({ ...editor, canUndo: editor.undoCount > 0 }, locked),
      reset: command("Reset", !locked && editor.undoCount > 0, editor.reset),
    },
    pages: {
      add: command("Add files", ready, () => choose("add")),
      selected: command("Extract pages", multiple, () => choose("selected")),
      remove: command("Remove pages", multiple, () => choose("remove")),
    },
    tools: {
      forms: command("Fill form", !locked, () => actions.navigate("forms")),
      markup: command("Sign & annotate", !locked, () => actions.navigate("markup")),
      seal: command("Personal seal", !locked, () => actions.navigate("seal")),
    },
    view: preview
      ? {
          ...previewCommands(preview, locked),
          go: command("Go to page...", ready, actions.goToPage),
        }
      : null,
  };
};

export type HomeCommands = ReturnType<typeof homeCommands>;

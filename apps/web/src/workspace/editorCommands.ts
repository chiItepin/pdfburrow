import type { KeyboardEvent } from "react";

export const command = (
  label: string,
  enabled: boolean,
  action: () => void,
  shortcut?: string,
) => ({
  label,
  enabled,
  shortcut,
  execute: () => {
    if (enabled) {
      action();
    }
  },
});
export type EditorCommand = ReturnType<typeof command>;

export const historyCommands = (
  history: { undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean },
  locked: boolean,
) => ({
  undo: command("Undo", !locked && history.canUndo, history.undo, "Ctrl / Cmd Z"),
  redo: command("Redo", !locked && history.canRedo, history.redo, "Shift Ctrl / Cmd Z"),
});

export const handleHistoryKey = (
  event: KeyboardEvent,
  commands: ReturnType<typeof historyCommands>,
) => {
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.nativeEvent.isComposing ||
    !(event.ctrlKey || event.metaKey) ||
    (event.target instanceof HTMLElement &&
      (event.target.isContentEditable ||
        event.target.closest("input,textarea,select,[role=dialog],dialog")))
  ) {
    return;
  }
  const key = event.key.toLowerCase();
  if (key === "z" || key === "y") {
    event.preventDefault();
    (event.shiftKey || key === "y" ? commands.redo : commands.undo).execute();
  }
};

export const pageCommands = (
  page: number,
  count: number,
  onPage: (page: number) => void,
  locked: boolean,
) => ({
  previous: command("Previous page", !locked && page > 1, () => onPage(page - 1)),
  next: command("Next page", !locked && page < count, () => onPage(page + 1)),
});

import { useState } from "react";
import { useFocusAfterCommit } from "@repo/core-ui";
import type { DiscardAction, HandoffResult, MoveDirection } from "./types";
import { toolCatalog, type DraftRoute, type PdfDraftRoute } from "./tools";
import { useInputDraft } from "./useInputDraft";
import { useDocumentJob } from "./useDocumentJob";
import { useWorkspaceLifecycle } from "./useWorkspaceLifecycle";
import { useHydrated } from "./useHydrated";

export const useDocumentWorkspace = () => {
  const hydrated = useHydrated();
  const [notice, announce] = useState("");
  const [confirmation, setConfirmation] = useState<DiscardAction | null>(null);
  const [interactionLocked, setInteractionLocked] = useState(false);
  const draft = useInputDraft(announce);
  const execution = useDocumentJob(announce);
  const focus = useWorkspaceLifecycle(draft.inputs.length, execution.job.phase, execution.onDemand);
  const focusAfterCommit = useFocusAfterCommit();
  const capable =
    !hydrated ||
    (typeof Worker !== "undefined" &&
      typeof Blob.prototype.arrayBuffer === "function" &&
      typeof crypto.randomUUID === "function");

  const addFiles = (files: FileList | readonly File[], route: DraftRoute) => {
    if (!execution.editable || !capable) {
      return;
    }
    execution.editDraft();
    draft.addFiles(files, toolCatalog.get(route).input);
  };
  const removeFile = (id: string) => {
    if (!execution.editable) {
      return;
    }
    execution.editDraft();
    draft.removeFile(id);
  };
  const moveFile = (id: string, target: number, direction?: MoveDirection) => {
    if (!execution.editable) {
      return;
    }
    execution.editDraft();
    draft.moveFile(id, target, direction);
  };
  const discardWork = (action: DiscardAction) => {
    execution.editDraft();
    if (action === "reset") {
      draft.resetDraft();
    }
    announce(
      action === "reset"
        ? "Workspace cleared. Original files are unchanged."
        : "Editing inputs. Previous output cleared.",
    );
    setConfirmation(null);
    focusAfterCommit(() =>
      action === "reset" ? draft.addButton.current : focus.draftHeading.current,
    );
  };
  const requestEdit = () => {
    if (execution.downloads.needsDownload()) {
      setConfirmation("edit");
    } else {
      discardWork("edit");
    }
  };
  return {
    draft,
    execution,
    focus,
    capable,
    confirmation,
    interactionLocked,
    setInteractionLocked,
    notice: draft.resourceError || notice,
    announce,
    addFiles,
    receivePdf: (file: File, route: PdfDraftRoute): HandoffResult => {
      if (!capable) {
        return {
          accepted: false,
          message:
            "This browser cannot run the local PDF worker. Try a current browser with local file support.",
        };
      }
      if (execution.locked || interactionLocked) {
        return {
          accepted: false,
          message: "Wait for the current operation to finish before changing tools.",
        };
      }
      const result = draft.replaceFile(file, toolCatalog.get(route).input);
      if (result.accepted) {
        execution.editDraft();
        setConfirmation(null);
      }
      return result;
    },
    removeFile,
    moveFile,
    discardForNavigation: () => {
      setInteractionLocked(false);
      execution.editDraft();
      draft.resetDraft();
      setConfirmation(null);
      announce("");
    },
    requestEdit,
    requestReset: () => setConfirmation("reset"),
    keepWorking: () => setConfirmation(null),
    confirmDiscard: () => {
      if (confirmation) {
        discardWork(confirmation);
      }
    },
  };
};

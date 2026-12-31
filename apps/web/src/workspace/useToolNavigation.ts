import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createNavigation } from "./navigation";
import type { usePersonalSeal } from "../seal/usePersonalSeal";
import type { useDocumentWorkspace } from "./useDocumentWorkspace";
import { useHomePdf } from "./useHomePdf";
import { toolCatalog } from "./tools";
import type { HandoffResult } from "./types";
import { readRoute } from "./routes";
import type { ToolRoute } from "./routes";
import { siteBasePath } from "./site";
import { updatePageMetadata } from "./updatePageMetadata";
import { useHydrated } from "./useHydrated";

export const useToolNavigation = (
  workspace: ReturnType<typeof useDocumentWorkspace>,
  seal: ReturnType<typeof usePersonalSeal>,
  initialRoute?: ToolRoute,
) => {
  const session = useHomePdf(workspace);
  const { selection: home, handoff } = session;
  const guard = {
    hasWork: workspace.draft.inputs.length > 0 || seal.hasWork || Boolean(home.name),
    locked: workspace.execution.locked || workspace.interactionLocked || seal.busy,
    discard: (destination: ToolRoute) => {
      workspace.discardForNavigation();
      seal.discard();
      if (destination === "home" && home.name) {
        home.show(home.position.index);
      } else {
        session.clear();
      }
    },
  };
  const hydrated = useHydrated();
  const [wasHydrated, setWasHydrated] = useState(hydrated);
  const latest = useRef(guard);
  const controller = useRef<ReturnType<typeof createNavigation> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [route, setRoute] = useState(() => initialRoute ?? readRoute(location, siteBasePath));
  const [confirmation, setConfirmation] = useState(false);
  const [notice, setNotice] = useState("");
  const [splitSelection, setSplitSelection] = useState<{
    id: string;
    pages: readonly number[];
  } | null>(null);
  if (hydrated !== wasHydrated) {
    setWasHydrated(hydrated);
    setRoute(readRoute(location, siteBasePath));
  }
  useLayoutEffect(() => {
    latest.current = guard;
  });
  useEffect(() => {
    controller.current = createNavigation({
      guard: () => latest.current,
      change: (next) => {
        if (next !== "split") {
          setSplitSelection(null);
        }
        setRoute(next);
        setNotice("");
        requestAnimationFrame(() => heading.current?.focus());
      },
      confirm: setConfirmation,
      blocked: () =>
        setNotice(
          "Navigation is locked while work is running. Wait for it to finish before changing tools.",
        ),
    });
    return () => {
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);
  useEffect(() => {
    updatePageMetadata(route);
  }, [route]);
  const transfer = (next: ToolRoute, receive: () => HandoffResult): HandoffResult =>
    controller.current?.transfer(next, receive) ?? {
      accepted: false,
      message: "Navigation is not ready. Try again.",
    };
  const receive = (file: File, next: ToolRoute): HandoffResult => {
    if (next === "home") {
      return workspace.receivePdf(file, "merge");
    }
    const target = toolCatalog.forPdf().find((tool) => tool.route === next);
    if (!target) {
      return { accepted: false, message: "Choose a tool that accepts PDFs." };
    }
    if (target.input !== "seal") {
      return workspace.receivePdf(file, target.route);
    }
    const result = seal.receivePdf(file);
    if (result.accepted) {
      workspace.discardForNavigation();
    }
    return result;
  };
  const navigate = (next: ToolRoute, pages?: readonly number[]) => {
    if (!home.name || next === route || next === "images" || next === "not-found") {
      controller.current?.request(next);
      return;
    }
    if (route === "home") {
      handoff((file) =>
        transfer(next, () => {
          const input = workspace.draft.inputs[0];
          if (next === "split" && pages && input && workspace.draft.ready) {
            setSplitSelection({ id: input.id, pages });
            workspace.execution.editDraft();
            return { accepted: true };
          }
          return receive(file, next);
        }),
      );
      return;
    }
    const { job, downloads, onDemand } = workspace.execution;
    if (job.phase === "complete" && !onDemand && downloads.outputs.length === 1) {
      const result = continueEditing(0, next);
      if (!result.accepted) {
        setNotice(result.message);
      }
      return;
    }
    controller.current?.request(next);
  };
  const continueEditing = (index: number, next: ToolRoute = "home") =>
    transfer(next, () => {
      const output = workspace.execution.downloads.values()[index];
      if (!output) {
        return { accepted: false, message: "The generated PDF is unavailable." };
      }
      return session.apply(output, (file) => receive(file, next));
    });
  const signForm = (): HandoffResult => {
    const destination = "markup";
    if (home.name) {
      return continueEditing(0, destination);
    }
    return transfer(destination, () => {
      const output = workspace.execution.downloads.values()[0];
      if (!output) {
        return { accepted: false, message: "The flattened PDF is unavailable. Generate it again." };
      }
      const file = new File([output.blob], output.suggestedFilename, { type: "application/pdf" });
      return workspace.receivePdf(file, destination);
    });
  };
  return {
    home,
    locked: guard.locked,
    route,
    heading,
    confirmation,
    notice,
    navigate,
    splitPages:
      splitSelection && splitSelection.id === workspace.draft.inputs[0]?.id
        ? splitSelection.pages
        : [],
    signForm,
    continueEditing: home.name && route !== "home" ? continueEditing : null,
    keep: () => {
      controller.current?.keep();
    },
    discard: () => {
      controller.current?.discard();
    },
  };
};

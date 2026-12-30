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
  const { selection: home, handoff } = useHomePdf();
  const guard = {
    hasWork: workspace.draft.inputs.length > 0 || seal.hasWork || Boolean(home.name),
    locked: workspace.execution.locked || workspace.interactionLocked || seal.busy,
    discard: () => {
      home.clear();
      workspace.discardForNavigation();
      seal.discard();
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
  const navigate = (next: ToolRoute) => {
    const target =
      route === "home" && home.name
        ? toolCatalog.forPdf().find((tool) => tool.route === next)
        : undefined;
    if (!target) {
      controller.current?.request(next);
      return;
    }
    handoff((file) =>
      transfer(next, () =>
        target.input === "seal" ? seal.receivePdf(file) : workspace.receivePdf(file, target.route),
      ),
    );
  };
  const signForm = (): HandoffResult => {
    const destination = "markup";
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
    signForm,
    keep: () => {
      controller.current?.keep();
    },
    discard: () => {
      controller.current?.discard();
    },
  };
};

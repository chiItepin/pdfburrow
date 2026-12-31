import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createNavigation } from "./navigation";
import type { usePersonalSeal } from "../seal/usePersonalSeal";
import type { useDocumentWorkspace } from "./useDocumentWorkspace";
import { useDocumentSession } from "./useDocumentSession";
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
  const [route, setRoute] = useState(() => initialRoute ?? readRoute(location, siteBasePath));
  const session = useDocumentSession(workspace, seal, route);
  const { editor: home, guard } = session;
  const hydrated = useHydrated();
  const [wasHydrated, setWasHydrated] = useState(hydrated);
  const latest = useRef(guard);
  const controller = useRef<ReturnType<typeof createNavigation> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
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
  const navigate = (next: ToolRoute, pages?: readonly number[]) => {
    const handoff = session.handoff(next, pages);
    if (!handoff) {
      controller.current?.request(next);
      return;
    }
    const result = transfer(next, handoff);
    if (route === "home") {
      session.report(result);
    } else if (!result.accepted) {
      setNotice(result.message);
    }
  };
  const continueEditing = (index: number) =>
    transfer("home", () => session.continueWith(index, "home"));
  return {
    home,
    locked: guard.locked,
    route,
    heading,
    confirmation,
    notice,
    navigate,
    splitPages: session.splitPages,
    signForm: () => transfer("markup", () => session.continueWith(0, "markup")),
    continueEditing: home.name && route !== "home" ? continueEditing : null,
    keep: () => {
      controller.current?.keep();
    },
    discard: () => {
      controller.current?.discard();
    },
  };
};

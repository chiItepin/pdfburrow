import { useRef, type RefObject } from "react";

export const useMenubarAction = (external?: RefObject<HTMLButtonElement | null>) => {
  const local = useRef<HTMLButtonElement>(null);
  const trigger = external ?? local;
  const pending = useRef<(() => void) | null>(null);
  return {
    trigger,
    defer: (action: () => void) => () => {
      pending.current = action;
    },
    onCloseAutoFocus: (event: Event) => {
      const action = pending.current;
      if (!action) {
        return;
      }
      event.preventDefault();
      pending.current = null;
      trigger.current?.focus();
      action();
    },
  };
};

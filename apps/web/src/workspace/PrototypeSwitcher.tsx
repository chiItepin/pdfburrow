import { Button } from "@repo/core-ui";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect } from "react";

export const PrototypeSwitcher = ({
  variants,
  current,
  onChange,
}: {
  variants: readonly { key: string; name: string }[];
  current: number;
  onChange: (key: string) => void;
}) => {
  const cycle = (step: number) => {
    const next = variants[(current + step + variants.length) % variants.length];
    if (next) {
      const url = new URL(location.href);
      url.searchParams.set("variant", next.key);
      history.replaceState(history.state, "", url);
      onChange(next.key);
    }
  };
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (event.target instanceof Element &&
          event.target.closest(
            "input, textarea, select, [contenteditable], [role=dialog], [role=menu], [role=slider], [role=radiogroup], [role=menubar]",
          ))
      ) {
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        cycle(event.key === "ArrowLeft" ? -1 : 1);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });
  return (
    <nav
      aria-label="Prototype variants"
      className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center rounded-full bg-foreground p-1 text-background shadow-lg"
    >
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        aria-label="Previous variant"
        onClick={() => cycle(-1)}
      >
        <ArrowLeft />
      </Button>
      <span aria-live="polite" className="w-32 text-center text-sm">
        {variants[current]?.key} — {variants[current]?.name}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        aria-label="Next variant"
        onClick={() => cycle(1)}
      >
        <ArrowRight />
      </Button>
    </nav>
  );
};

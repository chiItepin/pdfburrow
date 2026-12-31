import { Button } from "@repo/core-ui";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect } from "react";

declare const process: { env: { NODE_ENV: string } };
const labels = { A: "Preview", B: "Pages", C: "History" };
export type Variant = keyof typeof labels;
const requested =
  process.env.NODE_ENV === "development" && typeof window !== "undefined"
    ? new URLSearchParams(location.search).get("variant")
    : null;
export const initialVariant =
  requested === "A" || requested === "B" || requested === "C" ? requested : null;

export const PrototypeSwitcher = ({
  current,
  change,
}: {
  current: Variant;
  change: (v: Variant) => void;
}) => {
  const previous = current === "A" ? "C" : current === "B" ? "A" : "B";
  const next = current === "C" ? "A" : current === "A" ? "B" : "C";
  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.set("variant", current);
    history.replaceState(history.state, "", url);
    const key = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
            event.target.closest("input,textarea,select,[role=slider]")))
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        change(event.key === "ArrowLeft" ? previous : next);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [current, change, previous, next]);
  return (
    <div className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-foreground p-1 text-background shadow-lg">
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        aria-label="Previous variant"
        onClick={() => change(previous)}
      >
        <ArrowLeft />
      </Button>
      <span className="min-w-36 text-center text-sm whitespace-nowrap" aria-live="polite">
        Prototype {current} · {labels[current]}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        aria-label="Next variant"
        onClick={() => change(next)}
      >
        <ArrowRight />
      </Button>
    </div>
  );
};

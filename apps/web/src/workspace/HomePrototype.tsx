// Throwaway: should Home lead with the preview, pages, or edit history? ?variant=A/B/C
import { Button, Input } from "@repo/core-ui";
import { ChevronLeft, ChevronRight, Download, Redo2, Undo2, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { HomeWorkspace } from "./HomeWorkspace";
import { PrototypePaper, useLocalPages, type Sheet } from "./PrototypePaper";
import { initialVariant, PrototypeSwitcher, type Variant } from "./PrototypeSwitcher";
import { useHydrated } from "./useHydrated";
import type { useHomePdf } from "./useHomePdf";
import type { ToolRoute } from "./routes";
import { toolCatalog } from "./tools";

type Home = ReturnType<typeof useHomePdf>["selection"];
const actions = {
  remove: "Remove page",
  merge: "Add appendix",
  forms: "Fill name",
  markup: "Sign / note",
  split: "Extract page",
  seal: "Seal PDF",
  images: "Add image",
};
type Action = keyof typeof actions;
export const usePrototype = (
  route: ToolRoute,
  home: Home,
  navigate: (route: ToolRoute) => void,
) => {
  const hydrated = useHydrated();
  const [variant, change] = useState<Variant | null>(initialVariant);
  const [sample, setSample] = useState(true);
  const [active, select] = useState<Action | null>(null);
  const enabled = hydrated && route === "home" && variant;
  return {
    variant: enabled || null,
    change,
    sample,
    active: enabled ? active : null,
    select,
    navigate: (next: ToolRoute) => {
      if (!enabled || !(sample || home.name) || next === "not-found") return navigate(next);
      select(next === "home" ? null : next);
    },
    close: () => {
      home.clear();
      setSample(false);
      select(null);
    },
    trySample: () => {
      home.clear();
      setSample(true);
    },
  };
};
type Demo = ReturnType<typeof usePrototype>;
export const HomePrototype = ({ demo, home }: { demo: Demo; home: Home }) => (
  <>
    {demo.sample || home.name ? (
      <Document key={home.name} home={home} demo={demo} />
    ) : (
      <div className="pb-20">
        <HomeWorkspace home={home} onNavigate={demo.navigate} />
        <Button variant="outline" onClick={demo.trySample}>
          Try sample PDF
        </Button>
      </div>
    )}
    {demo.variant && <PrototypeSwitcher current={demo.variant} change={demo.change} />}
  </>
);

const Document = ({ demo, home }: { demo: Demo; home: Home }) => {
  const { urls, error } = useLocalPages(home.file, demo.sample);
  return (
    <section className="@container pt-6 pb-24">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-xl @lg:text-2xl">{home.name || "Design agreement.pdf"}</h2>
          <p className="text-xs text-muted-foreground">
            {demo.sample ? "Sample" : "Preview · up to 8 pages"} · Simulated edits and downloads
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={demo.close}
          aria-label={demo.sample ? "Choose another PDF" : "Close PDF"}
        >
          <X />{" "}
          <span className="hidden @lg:inline">
            {demo.sample ? "Choose another PDF" : "Close PDF"}
          </span>
        </Button>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : demo.sample || urls.length ? (
        <Editor
          demo={demo}
          original={Array.from({ length: demo.sample ? 5 : urls.length }, (_, i) => ({
            id: i + 1,
            marks: [],
            ...(urls[i] ? { url: urls[i] } : {}),
          }))}
        />
      ) : (
        <p role="status">Preparing local preview…</p>
      )}
    </section>
  );
};

type Layout = {
  canvas: ReactNode;
  pages: ReactNode;
  tools: ReactNode;
  history: ReactNode;
  panel: ReactNode;
};
export const VariantA = ({ canvas, pages, tools, panel }: Layout) => (
  <div className="grid items-start gap-4 @2xl:grid-cols-[1fr_14rem]">
    <div className="space-y-3 @2xl:order-last">
      <h3 className="hidden text-xl @2xl:block">Edit document</h3>
      {tools}
      {panel}
    </div>
    <div className="min-w-0">
      {canvas}
      <div className="mt-3 flex gap-2 overflow-auto p-1 [&>*]:w-16">{pages}</div>
    </div>
  </div>
);
export const VariantB = ({ pages, tools, panel }: Layout) => (
  <div className="space-y-4">
    {tools}
    {panel}
    <div className="grid grid-cols-2 gap-4 @lg:grid-cols-3 @3xl:grid-cols-4">{pages}</div>
  </div>
);
export const VariantC = ({ canvas, tools, history, panel }: Layout) => (
  <div className="grid items-start gap-6 @2xl:grid-cols-[17rem_1fr]">
    <div className="space-y-4">
      <h3 className="text-xl">Document history</h3>
      {history}
      <h3 className="border-t pt-4 text-lg">Next step</h3>
      {tools}
      {panel}
    </div>
    {canvas}
  </div>
);

const Editor = ({ demo, original }: { demo: Demo; original: Sheet[] }) => {
  const [steps, setSteps] = useState([{ label: "Original PDF", sheets: original }]);
  const [cursor, go] = useState(0);
  const [index, focus] = useState(0);
  const [text, write] = useState("");
  const [message, report] = useState("");
  const sheets = steps[cursor]?.sheets ?? original;
  const at = Math.min(index, sheets.length - 1);
  const sheet = sheets[at];
  if (!sheet) return null;
  const { active, variant } = demo;
  const move = (position: number) => {
    go(position);
    report("");
    demo.select(null);
  };
  const apply = (action: Action) => {
    const append = action === "merge" || action === "images";
    const mark = action === "seal" ? "Sample seal" : text.trim() || "A. Rivera";
    const next = append
      ? [...sheets, { id: 6 + cursor, marks: action === "images" ? ["Sample image"] : [] }]
      : action === "remove"
        ? sheets.filter((_, i) => i !== at)
        : action === "split"
          ? [sheet]
          : sheets.map((page, i) => (i === at ? { ...page, marks: [...page.marks, mark] } : page));
    const label = actions[action] + (append || action === "seal" ? "" : ` · p. ${at + 1}`);
    setSteps([...steps.slice(0, cursor + 1), { label, sheets: next }]);
    move(cursor + 1);
    focus(append ? next.length - 1 : Math.min(at, next.length - 1));
    write("");
  };
  const tools = (
    <div
      className={
        variant === "B"
          ? "grid grid-cols-2 gap-1 @lg:flex @lg:flex-wrap"
          : "grid grid-cols-2 gap-1 @2xl:grid-cols-1"
      }
    >
      {toolCatalog.forPdf().map(({ route, icon: Icon }) => (
        <Button
          key={route}
          size="sm"
          className="min-w-0 justify-start text-sm has-[>svg]:px-1.5"
          variant={active === route ? "default" : "ghost"}
          aria-pressed={active === route}
          onClick={() => {
            demo.select(route === active ? null : route);
            report("");
          }}
        >
          <Icon />
          {actions[route]}
        </Button>
      ))}
    </div>
  );
  const panel = active && (
    <div className="space-y-3 rounded-lg border bg-muted/40 p-3 text-sm">
      <h3 className="text-lg">{actions[active]}</h3>
      {active === "forms" || active === "markup" ? (
        <Input
          value={text}
          aria-label={actions[active]}
          placeholder="A. Rivera"
          onChange={(e) => write(e.target.value)}
        />
      ) : (
        <p>
          {
            {
              remove:
                sheets.length === 1
                  ? "Keep at least one page."
                  : `Remove page ${at + 1} from this copy.`,
              split: `Continue with page ${at + 1} only. Undo to restore the rest.`,
              merge: "Append one sample page.",
              images: "Append a sample image page.",
              seal: "Finish this copy. Undo the seal to resume editing.",
            }[active]
          }
        </p>
      )}
      <div className="flex gap-1">
        <Button
          size="sm"
          disabled={active === "remove" && sheets.length === 1}
          onClick={() => apply(active)}
        >
          Apply
        </Button>
        <Button variant="ghost" size="sm" onClick={() => demo.select(null)}>
          Cancel
        </Button>
      </div>
    </div>
  );
  const pages = sheets.map((page, i) => (
    <Button
      key={page.id}
      variant="ghost"
      aria-pressed={i === at}
      aria-label={`Page ${i + 1}`}
      onClick={() => focus(i)}
      className="h-auto min-w-0 flex-col gap-1 rounded-md border border-transparent p-1 text-xs aria-pressed:border-foreground aria-pressed:bg-muted"
    >
      <PrototypePaper sheet={page} />
      {i + 1}
    </Button>
  ));
  const canvas = (
    <div className="rounded-lg border bg-muted/50 p-3">
      <div className="mx-auto max-w-[min(100%,39vh)]">
        <PrototypePaper sheet={sheet} />
      </div>
      <div className="mt-2 flex items-center justify-center gap-4 text-sm">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous page"
          disabled={!at}
          onClick={() => focus(at - 1)}
        >
          <ChevronLeft />
        </Button>
        Page {at + 1} of {sheets.length}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next page"
          disabled={at === sheets.length - 1}
          onClick={() => focus(at + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
  const history = (
    <div className="grid gap-1 border-l pl-2">
      {steps.map((step, i) => (
        <Button
          key={i}
          size="sm"
          variant={cursor === i ? "secondary" : "ghost"}
          className="justify-start text-sm"
          onClick={() => move(i)}
        >
          {i}. {step.label}
        </Button>
      ))}
    </div>
  );
  const View = variant === "A" ? VariantA : variant === "B" ? VariantB : VariantC;
  const sealed = steps[cursor]?.label === actions.seal;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-1 border-y py-2">
        <Button
          size="icon"
          variant="ghost"
          aria-label="Undo"
          disabled={!cursor}
          onClick={() => move(cursor - 1)}
        >
          <Undo2 />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Redo"
          disabled={cursor === steps.length - 1}
          onClick={() => move(cursor + 1)}
        >
          <Redo2 />
        </Button>
        <Button size="sm" variant="ghost" disabled={!cursor} onClick={() => move(0)}>
          Reset
        </Button>
        <span
          className="order-last w-full text-xs text-muted-foreground @2xl:order-none @2xl:w-auto"
          role="status"
        >
          {sheets.length} {sheets.length === 1 ? "page" : "pages"} · {cursor}{" "}
          {cursor === 1 ? "edit" : "edits"} · {steps[cursor]?.label}
        </span>
        <Button
          className="ml-auto"
          size="sm"
          onClick={() =>
            report(
              `Download preview: ${sheets.length} page(s), ${cursor} edit(s). No file was created.`,
            )
          }
        >
          <Download />
          Download
        </Button>
      </div>
      {message && (
        <p className="mb-3 text-sm" role="status">
          {message}
        </p>
      )}
      <View
        canvas={canvas}
        pages={pages}
        tools={sealed ? <p>Sealed copy. Undo to edit.</p> : tools}
        history={history}
        panel={!sealed && panel}
      />
    </>
  );
};

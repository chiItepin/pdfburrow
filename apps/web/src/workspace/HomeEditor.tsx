import { useState } from "react";
import { Button, ConfirmDiscard } from "@repo/core-ui";
import { AddPdfPanel } from "./AddPdfPanel";
import {
  Download,
  FileMinus,
  FilePlus,
  LockKeyhole,
  Redo2,
  Scissors,
  Undo2,
  X,
} from "lucide-react";
import { HomePreview } from "./HomePreview";
import { useHomeEdit } from "./useHomeEdit";
import { routePath, type ToolRoute } from "./routes";
import { siteBasePath } from "./site";
import { toolCatalog } from "./tools";
import type { useDocumentWorkspace } from "./useDocumentWorkspace";
import type { useHomePdf } from "./useHomePdf";

const editorTools = [
  { tool: toolCatalog.get("forms"), label: "Fill form" },
  { tool: toolCatalog.get("markup"), label: "Sign & annotate" },
  { tool: toolCatalog.get("seal"), label: "Personal seal" },
];

export const HomeEditor = ({
  home,
  workspace,
  onNavigate,
}: {
  home: ReturnType<typeof useHomePdf>["selection"];
  workspace: ReturnType<typeof useDocumentWorkspace>;
  onNavigate: (route: ToolRoute, pages?: readonly number[]) => void;
}) => {
  const { draft, execution } = workspace;
  const { job, locked } = execution;
  const { index, last } = home.position;
  const input = draft.inputs[0];
  const { page, setPage, show, edit, action, choose, pages, toggle, problem } = useHomeEdit(
    home,
    workspace,
  );
  const selecting = action === "remove" || action === "selected";
  const removingAll = action === "remove" && pages.length === draft.pageCount;
  const [closing, close] = useState(false);
  return (
    <section className="@container py-6" aria-labelledby="home-heading">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 id="home-heading" className="truncate text-xl @lg:text-2xl" title={home.name}>
            <span role="status">{home.name}</span>
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <LockKeyhole size={13} />
            Files stay on your device
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={locked}
          aria-label="Remove PDF"
          onClick={() => (last ? close(true) : home.clear())}
        >
          <X />
          <span className="hidden @lg:inline">Remove PDF</span>
        </Button>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-1 border-y py-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Undo"
          title="Undo"
          disabled={locked || !index}
          onClick={() => show(index - 1)}
        >
          <Undo2 />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Redo"
          title="Redo"
          disabled={locked || index === last}
          onClick={() => show(index + 1)}
        >
          <Redo2 />
        </Button>
        <Button variant="ghost" size="sm" disabled={locked || !index} onClick={() => show(0)}>
          Reset
        </Button>
        <span
          className="order-last w-full text-xs text-muted-foreground @2xl:order-none @2xl:w-auto"
          aria-live="polite"
        >
          {index
            ? `Working copy · ${index} undo ${index === 1 ? "step" : "steps"}`
            : "Original PDF"}
        </span>
        <Button
          size="sm"
          className="ml-auto"
          disabled={locked || !draft.ready}
          onClick={home.download}
        >
          <Download />
          Download
        </Button>
      </div>
      {problem && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {problem}
        </p>
      )}
      <div className="grid items-start gap-4 @2xl:grid-cols-[minmax(0,1fr)_14rem]">
        <aside className="contents @2xl:order-last @2xl:block @2xl:space-y-3">
          <h3 className="hidden text-xl @2xl:block">Edit document</h3>
          {draft.ready && input && (
            <div className="grid grid-cols-3 gap-1 @2xl:grid-cols-1 @2xl:border-b @2xl:pb-3">
              <Button
                variant="ghost"
                size="sm"
                className="h-auto flex-col gap-1 text-xs has-[>svg]:px-1 @2xl:flex-row @2xl:justify-start @2xl:text-sm"
                disabled={locked}
                aria-pressed={action === "add"}
                onClick={() => choose("add")}
              >
                <FilePlus />
                Add PDF
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-auto flex-col gap-1 text-xs has-[>svg]:px-1 @2xl:flex-row @2xl:justify-start @2xl:text-sm"
                disabled={locked || draft.pageCount === 1}
                aria-pressed={action === "selected"}
                onClick={() => choose("selected")}
              >
                <Scissors />
                Extract pages
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-auto flex-col gap-1 text-xs has-[>svg]:px-1 @2xl:flex-row @2xl:justify-start @2xl:text-sm"
                disabled={locked || draft.pageCount === 1}
                aria-pressed={action === "remove"}
                onClick={() => choose("remove")}
              >
                <FileMinus />
                Remove pages
              </Button>
              {action === "add" && (
                <AddPdfPanel
                  pageCount={draft.pageCount}
                  sourceBytes={input.size}
                  locked={locked}
                  apply={edit}
                  cancel={() => choose(null)}
                />
              )}
              {selecting && !locked && (
                <div className="col-span-full space-y-2 rounded-lg border bg-muted/40 p-3 text-sm">
                  <p>Use the thumbnails to select pages.</p>
                  <p aria-live="polite" className="max-h-24 overflow-auto">
                    {action === "remove" ? "Remove" : "Keep only"}:{" "}
                    {pages.join(", ") || "No pages selected"}
                  </p>
                  {removingAll && <p>Keep at least one page.</p>}
                  <Button
                    size="sm"
                    disabled={!pages.length || removingAll}
                    onClick={() => void edit()}
                  >
                    Apply
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => choose(null)}>
                    Cancel
                  </Button>
                  {action === "selected" && (
                    <Button
                      className="block h-auto px-0 text-sm whitespace-normal"
                      variant="link"
                      onClick={() => onNavigate("split", pages)}
                    >
                      More split options
                    </Button>
                  )}
                </div>
              )}
              {locked && (
                <Button
                  className="col-span-full"
                  variant="outline"
                  disabled={job.phase === "cancelling"}
                  onClick={execution.cancel}
                >
                  {job.phase === "cancelling" ? "Cancelling…" : "Cancel edit"}
                </Button>
              )}
              {job.phase === "cancelled" && (
                <p className="col-span-full text-sm">Edit cancelled. Your PDF is unchanged.</p>
              )}
            </div>
          )}
          <div className="order-last grid gap-1 @2xl:grid-cols-1">
            {editorTools.map(({ tool, label }) => (
              <Button
                key={tool.route}
                asChild
                size="sm"
                variant="ghost"
                className="h-auto min-h-9 min-w-0 justify-start text-sm whitespace-normal has-[>svg]:px-1.5"
              >
                <a
                  href={routePath(tool.route, siteBasePath)}
                  aria-label={`Open ${label}`}
                  aria-disabled={locked}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                      return;
                    }
                    event.preventDefault();
                    if (!locked) {
                      onNavigate(tool.route);
                    }
                  }}
                >
                  <tool.icon />
                  {label}
                </a>
              </Button>
            ))}
          </div>
        </aside>
        {draft.ready && input ? (
          <HomePreview
            key={input.id}
            draft={draft}
            locked={locked}
            page={page}
            onPage={setPage}
            selected={selecting ? pages : null}
            onToggle={toggle}
          />
        ) : (
          <div className="rounded-lg border bg-muted/50 p-8 text-center text-sm">
            {input?.status === "pending"
              ? "Checking PDF locally…"
              : "Preview unavailable. You can still try a compatible tool."}
            {input?.status === "error" && (
              <Button
                className="mt-3 block"
                variant="outline"
                onClick={() => draft.retryValidation(input.id)}
              >
                Retry validation
              </Button>
            )}
          </div>
        )}
      </div>
      <ConfirmDiscard
        open={closing}
        description="Remove this PDF and all its edits from this tab? Download the copy you want to keep first."
        onKeep={() => close(false)}
        onDiscard={home.clear}
      />
    </section>
  );
};

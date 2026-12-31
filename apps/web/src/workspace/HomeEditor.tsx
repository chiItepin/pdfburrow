import { useRef, useState } from "react";
import {
  Button,
  ConfirmDiscard,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@repo/core-ui";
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
import { HomePageSelection, HomePreview } from "./HomePreview";
import type { DocumentEditor } from "./useDocumentSession";
import { routePath, type ToolRoute } from "./routes";
import { siteBasePath } from "./site";
import { toolCatalog } from "./tools";

const editorTools = [
  { tool: toolCatalog.get("forms"), label: "Fill form" },
  { tool: toolCatalog.get("markup"), label: "Sign & annotate" },
  { tool: toolCatalog.get("seal"), label: "Personal seal" },
];
const actions = [
  {
    id: "add",
    label: "Add PDF",
    icon: FilePlus,
    description: "Choose one or more PDFs, arrange them, then choose where to insert them.",
  },
  {
    id: "selected",
    label: "Extract pages",
    icon: Scissors,
    description: "Select the pages to keep in your working copy.",
  },
  {
    id: "remove",
    label: "Remove pages",
    icon: FileMinus,
    description: "Select the pages to remove from your working copy.",
  },
] as const;

export const HomeEditor = ({
  editor,
  onNavigate,
}: {
  editor: DocumentEditor;
  onNavigate: (route: ToolRoute, pages?: readonly number[]) => void;
}) => {
  const { preview, locked, undoCount, canRedo, action, choose, error: problem } = editor;
  const selecting = action === "remove" || action === "selected";
  const [closing, close] = useState(false);
  const undo = useRef<HTMLButtonElement>(null);
  const triggers = useRef<HTMLDivElement>(null);
  const warnings = editor.warnings.map((warning) => (
    <p key={warning} className="mb-2 text-sm">
      {warning}
    </p>
  ));
  return (
    <section className="@container py-6" aria-labelledby="home-heading">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 id="home-heading" className="truncate text-xl @lg:text-2xl" title={editor.name}>
            <span role="status">{editor.name}</span>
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
          onClick={() => (undoCount || canRedo ? close(true) : editor.close())}
        >
          <X />
          <span className="hidden @lg:inline">Remove PDF</span>
        </Button>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-1 border-y py-2">
        <Button
          ref={undo}
          variant="ghost"
          size="icon"
          aria-label="Undo"
          title="Undo"
          disabled={locked || !undoCount}
          onClick={editor.undo}
        >
          <Undo2 />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Redo"
          title="Redo"
          disabled={locked || !canRedo}
          onClick={editor.redo}
        >
          <Redo2 />
        </Button>
        <Button variant="ghost" size="sm" disabled={locked || !undoCount} onClick={editor.reset}>
          Reset
        </Button>
        <span
          className="order-last w-full text-xs text-muted-foreground @2xl:order-none @2xl:w-auto"
          aria-live="polite"
        >
          {undoCount
            ? `Working copy · ${undoCount} undo ${undoCount === 1 ? "step" : "steps"}`
            : "Original PDF"}
        </span>
        <Button
          size="sm"
          className="ml-auto"
          disabled={locked || !preview}
          onClick={editor.download}
        >
          <Download />
          Download
        </Button>
      </div>
      {warnings}
      {problem && !action && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {problem}
        </p>
      )}
      <div className="grid items-start gap-4 @2xl:grid-cols-[minmax(0,1fr)_14rem]">
        <aside className="contents @2xl:order-last @2xl:block @2xl:space-y-3">
          <h3 className="hidden text-xl @2xl:block">Edit document</h3>
          {preview && (
            <div
              ref={triggers}
              className="grid grid-cols-3 gap-1 @2xl:grid-cols-1 @2xl:border-b @2xl:pb-3"
            >
              {actions.map(({ id, label, icon: Icon, description }) => (
                <Dialog
                  key={id}
                  open={action === id}
                  onOpenChange={(open) => {
                    if (!locked) {
                      choose(open ? id : null);
                    }
                  }}
                >
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto flex-col gap-1 text-xs has-[>svg]:px-1 @2xl:flex-row @2xl:justify-start @2xl:text-sm"
                      disabled={locked || (id !== "add" && preview.count === 1)}
                    >
                      <Icon />
                      {label}
                    </Button>
                  </DialogTrigger>
                  <DialogContent
                    showCloseButton={!locked}
                    onCloseAutoFocus={(event) => {
                      // Applying a new version unmounts the triggers during validation.
                      if (!triggers.current && undo.current) {
                        event.preventDefault();
                        undo.current.focus();
                      }
                    }}
                  >
                    <div className="space-y-1 pr-8">
                      <DialogTitle className="text-xl font-semibold">{label}</DialogTitle>
                      <DialogDescription className="text-sm text-muted-foreground">
                        {description}
                      </DialogDescription>
                    </div>
                    {warnings}
                    {problem && (
                      <p role="alert" className="text-sm text-destructive">
                        {problem}
                      </p>
                    )}
                    {editor.phase === "cancelled" && (
                      <p role="status" className="text-sm">
                        Edit cancelled. Your PDF is unchanged.
                      </p>
                    )}
                    {id === "add" ? (
                      <AddPdfPanel
                        pageCount={preview.count}
                        sourceBytes={preview.size}
                        locked={locked}
                        apply={editor.addPdfs}
                        cancel={() => choose(null)}
                      />
                    ) : (
                      <HomePageSelection
                        preview={preview}
                        editor={editor}
                        onSplit={(pages) => onNavigate("split", pages)}
                      />
                    )}
                    {locked && (
                      <Button
                        className="col-span-full"
                        variant="outline"
                        disabled={editor.phase === "cancelling"}
                        onClick={editor.cancel}
                      >
                        {editor.phase === "cancelling" ? "Cancelling…" : "Cancel edit"}
                      </Button>
                    )}
                  </DialogContent>
                </Dialog>
              ))}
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
        {preview ? (
          <HomePreview key={preview.id} preview={preview} locked={locked || selecting} />
        ) : (
          <div className="rounded-lg border bg-muted/50 p-8 text-center text-sm">
            {editor.checking
              ? "Checking PDF locally…"
              : "Preview unavailable. You can still try a compatible tool."}
            {editor.retry && (
              <Button className="mt-3 block" variant="outline" onClick={editor.retry}>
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
        onDiscard={editor.close}
      />
    </section>
  );
};

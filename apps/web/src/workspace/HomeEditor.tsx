import { useRef, useState } from "react";
import {
  Button,
  ConfirmDiscard,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Input,
} from "@repo/core-ui";
import { Download, LockKeyhole } from "lucide-react";
import { AddFilesPanel } from "./AddFilesPanel";
import { documentAccept } from "./documentFiles";
import { handleHistoryKey } from "./editorCommands";
import { GoToPage } from "./GoToPage";
import { homeCommands } from "./homeCommands";
import { HomeMenubar } from "./HomeMenubar";
import { HomePageSelection, HomePreview } from "./HomePreview";
import type { ToolRoute } from "./routes";
import type { DocumentEditor } from "./useDocumentSession";

const descriptions = {
  add: "Add PDFs, JPEGs or PNGs in the order you choose. Each image becomes one PDF page.",
  selected: "Select the pages to keep in your working copy.",
  remove: "Select the pages to remove from your working copy.",
};

export const HomeEditor = ({
  editor,
  onNavigate,
}: {
  editor: DocumentEditor;
  onNavigate: (route: ToolRoute, pages?: readonly number[]) => void;
}) => {
  const { preview, locked, undoCount, canRedo, action, choose, error } = editor;
  const [dialog, setDialog] = useState<"open" | "close" | "page" | null>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const pages = useRef<HTMLButtonElement>(null);
  const commands = homeCommands(editor, {
    open: () => setDialog("open"),
    close: () => (undoCount || canRedo ? setDialog("close") : editor.close()),
    goToPage: () => setDialog("page"),
    navigate: onNavigate,
  });
  const warnings = editor.warnings.map((warning) => (
    <p key={warning} className="mb-2 text-sm">
      {warning}
    </p>
  ));
  const cancel = () => setDialog(null);
  return (
    <section
      className="@container py-6"
      aria-labelledby="home-heading"
      onKeyDownCapture={(event) => {
        if (!dialog && !action && !locked) {
          handleHistoryKey(event, commands.edit);
        }
      }}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2
            id="home-heading"
            tabIndex={-1}
            className="truncate text-xl @lg:text-2xl"
            title={editor.name}
          >
            <span role="status">{editor.name}</span>
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <LockKeyhole size={13} /> Files stay on your device
            <span aria-live="polite">
              ·{" "}
              {undoCount
                ? `Working copy · ${undoCount} undo ${undoCount === 1 ? "step" : "steps"}`
                : "Original PDF"}
            </span>
          </p>
        </div>
        <Button
          size="sm"
          disabled={!commands.file.download.enabled}
          onClick={commands.file.download.execute}
        >
          <Download />
          Download
        </Button>
      </div>
      <HomeMenubar
        commands={commands}
        zoomLabel={preview?.zoomLabel ?? ""}
        undoRef={undo}
        pagesRef={pages}
      />
      {warnings}
      {error && !action && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {error}
        </p>
      )}
      {locked && !action && (
        <Button variant="outline" disabled={editor.phase === "cancelling"} onClick={editor.cancel}>
          Cancel processing
        </Button>
      )}
      {preview && commands.view ? (
        <HomePreview
          key={preview.id}
          preview={preview}
          view={commands.view}
          locked={locked || Boolean(action)}
        />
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
      {action && preview && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !locked) {
              choose(null);
            }
          }}
        >
          <DialogContent
            showCloseButton={!locked}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              const target = editor.phase === "processing" ? undo.current : pages.current;
              target?.focus();
            }}
          >
            <div className="space-y-1 pr-8">
              <DialogTitle className="text-xl font-semibold">
                {commands.pages[action].label}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {descriptions[action]}
              </DialogDescription>
            </div>
            {warnings}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {editor.phase === "cancelled" && (
              <p role="status" className="text-sm">
                Edit cancelled. Your PDF is unchanged.
              </p>
            )}
            {action === "add" ? (
              <AddFilesPanel
                pageCount={preview.count}
                sourceBytes={preview.size}
                locked={locked}
                apply={editor.addFiles}
                cancel={() => choose(null)}
              />
            ) : (
              <HomePageSelection
                preview={preview}
                editor={editor}
                onSplit={(selection) => onNavigate("split", selection)}
              />
            )}
            {locked && (
              <Button
                variant="outline"
                disabled={editor.phase === "cancelling"}
                onClick={editor.cancel}
              >
                {editor.phase === "cancelling" ? "Cancelling…" : "Cancel edit"}
              </Button>
            )}
          </DialogContent>
        </Dialog>
      )}
      {dialog === "page" && preview && (
        <GoToPage
          page={preview.page}
          count={preview.count}
          onCancel={cancel}
          onPage={(number) => {
            preview.setPage(number);
            cancel();
          }}
        />
      )}
      {dialog === "open" && (
        <Dialog open onOpenChange={cancel}>
          <DialogContent>
            <DialogTitle className="pr-8 text-xl font-semibold">Open file</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Choosing a PDF, JPEG or PNG replaces the current document and its history. Download
              any edits you want to keep first.
            </DialogDescription>
            <Input
              type="file"
              accept={documentAccept}
              aria-label="Open PDF or image"
              onChange={({ currentTarget }) => {
                if (currentTarget.files?.length) {
                  editor.open(currentTarget.files);
                  cancel();
                }
              }}
            />
            <Button variant="outline" onClick={cancel}>
              Cancel
            </Button>
          </DialogContent>
        </Dialog>
      )}
      <ConfirmDiscard
        open={dialog === "close"}
        description="Remove this PDF and all its edits from this tab? Download the copy you want to keep first."
        onKeep={cancel}
        onDiscard={editor.close}
      />
    </section>
  );
};

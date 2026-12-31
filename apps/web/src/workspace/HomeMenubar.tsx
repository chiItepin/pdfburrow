import {
  Button,
  Menubar,
  MenubarContent,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@repo/core-ui";
import { Redo2, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import type { RefObject } from "react";
import type { HomeCommands, previewCommands } from "./homeCommands";
import type { EditorCommand } from "./editorCommands";
import { CommandItem } from "./CommandItem";
import { useMenubarAction } from "./useMenubarAction";

const Menu = ({
  label,
  items,
  triggerRef,
}: {
  label: string;
  items: readonly (EditorCommand | null)[];
  triggerRef?: RefObject<HTMLButtonElement | null>;
}) => {
  const { trigger, defer, onCloseAutoFocus } = useMenubarAction(triggerRef);
  return (
    <MenubarMenu>
      <MenubarTrigger ref={trigger} className="px-1.5 @sm:px-2">
        {label}
      </MenubarTrigger>
      <MenubarContent onCloseAutoFocus={onCloseAutoFocus}>
        {items.map((item, i) =>
          item ? (
            <CommandItem key={item.label} command={item} defer={defer} />
          ) : (
            <MenubarSeparator key={i} />
          ),
        )}
      </MenubarContent>
    </MenubarMenu>
  );
};

export const ZoomControls = ({
  view,
  label,
}: {
  view: ReturnType<typeof previewCommands>;
  label: string;
}) => (
  <div role="group" aria-label="Preview zoom" className="flex items-center">
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={view.zoomOut.label}
      title={view.zoomOut.label}
      disabled={!view.zoomOut.enabled}
      onClick={view.zoomOut.execute}
    >
      <ZoomOut />
    </Button>
    <Button
      variant="ghost"
      size="sm"
      className="min-w-16 px-1 text-sm tabular-nums"
      aria-label={view.fit.label}
      title={view.fit.label}
      disabled={!view.fit.enabled}
      onClick={view.fit.execute}
    >
      <span aria-live="polite">{label}</span>
    </Button>
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={view.zoomIn.label}
      title={view.zoomIn.label}
      disabled={!view.zoomIn.enabled}
      onClick={view.zoomIn.execute}
    >
      <ZoomIn />
    </Button>
  </div>
);

export const HomeMenubar = ({
  commands,
  zoomLabel,
  undoRef,
  pagesRef,
}: {
  commands: HomeCommands;
  zoomLabel: string;
  undoRef: RefObject<HTMLButtonElement | null>;
  pagesRef: RefObject<HTMLButtonElement | null>;
}) => {
  const { file, edit, pages, tools, view } = commands;
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-y py-2">
      <Menubar
        aria-label="Document commands"
        className="h-auto max-w-full flex-wrap gap-0 border-0 bg-transparent p-0 shadow-none max-sm:h-auto"
      >
        <Menu label="File" items={[file.open, file.download, null, file.close]} />
        <Menu label="Edit" items={[edit.undo, edit.redo, null, edit.reset]} />
        <Menu label="Pages" items={Object.values(pages)} triggerRef={pagesRef} />
        <Menu label="Tools" items={Object.values(tools)} />
        {view && (
          <Menu
            label="View"
            items={[
              view.previous,
              view.next,
              view.go,
              null,
              view.zoomOut,
              view.zoomIn,
              view.fit,
              view.width,
            ]}
          />
        )}
      </Menubar>
      <div className="flex flex-wrap items-center gap-1">
        <Button
          ref={undoRef}
          variant="ghost"
          size="icon-sm"
          aria-label={edit.undo.label}
          title={edit.undo.label}
          disabled={!edit.undo.enabled}
          onClick={edit.undo.execute}
        >
          <Undo2 />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={edit.redo.label}
          title={edit.redo.label}
          disabled={!edit.redo.enabled}
          onClick={edit.redo.execute}
        >
          <Redo2 />
        </Button>
        {view && <ZoomControls view={view} label={zoomLabel} />}
      </div>
    </div>
  );
};

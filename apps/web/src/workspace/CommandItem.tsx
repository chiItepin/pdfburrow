import { MenubarItem, MenubarShortcut } from "@repo/core-ui";
import type { EditorCommand } from "./editorCommands";

export const CommandItem = ({
  command,
  defer,
}: {
  command: EditorCommand;
  defer?: (action: () => void) => () => void;
}) => (
  <MenubarItem
    disabled={!command.enabled}
    onSelect={defer ? defer(command.execute) : command.execute}
  >
    {command.label}
    {command.shortcut && <MenubarShortcut aria-hidden="true">{command.shortcut}</MenubarShortcut>}
  </MenubarItem>
);

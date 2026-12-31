import { useRef, useState } from "react";
import {
  Button,
  DialogFooter,
  Input,
  NativeSelect,
  NativeSelectOption,
  useFocusAfterCommit,
} from "@repo/core-ui";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { fileAdditionError } from "./resourcePolicy";
import { documentAccept } from "./documentFiles";

export const AddFilesPanel = ({
  pageCount,
  sourceBytes,
  locked,
  apply,
  cancel,
}: {
  pageCount: number;
  sourceBytes: number;
  locked: boolean;
  apply: (files: File[], insertAfter: number) => Promise<void>;
  cancel: () => void;
}) => {
  const picker = useRef<HTMLInputElement>(null);
  const chooseButton = useRef<HTMLButtonElement>(null);
  const focusAfterCommit = useFocusAfterCommit();
  const files = useRef(new Map<string, File>());
  const [items, setItems] = useState<{ id: string; name: string; size: number }[]>([]);
  const [position, setPosition] = useState(pageCount);
  const [error, setError] = useState("");
  const add = (incoming: File[]) => {
    const problem = fileAdditionError(
      { count: 1 + items.length, bytes: items.reduce((sum, item) => sum + item.size, sourceBytes) },
      incoming,
    );
    setError(problem);
    if (problem) {
      return;
    }
    const added = incoming.map((file) => {
      const id = crypto.randomUUID();
      files.current.set(id, file);
      return { id, name: file.name, size: file.size };
    });
    setItems([...items, ...added]);
  };
  const move = (from: number, to: number) => {
    const next = [...items];
    const [item] = next.splice(from, 1);
    if (item) {
      next.splice(to, 0, item);
      setItems(next);
    }
  };
  return (
    <fieldset disabled={locked} className="min-w-0 space-y-4 text-sm">
      <Input
        type="file"
        multiple
        accept={documentAccept}
        aria-label="Choose files to add"
        className="hidden"
        ref={picker}
        onChange={({ currentTarget }) => {
          if (currentTarget.files?.length) {
            add(Array.from(currentTarget.files));
          }
          currentTarget.value = "";
        }}
      />
      <Button
        ref={chooseButton}
        variant="outline"
        className="w-full"
        onClick={() => picker.current?.click()}
      >
        Choose files
      </Button>
      {error && <p role="alert">{error}</p>}
      {items.length > 0 && (
        <>
          <ol className="max-h-[35dvh] space-y-2 overflow-y-auto p-1">
            {items.map(({ id, name }, i) => (
              <li
                key={id}
                className="flex flex-wrap items-center justify-between gap-2 border-b pb-1"
              >
                <p className="min-w-24 flex-1 break-all">
                  {i + 1}. {name}
                </p>
                <div className="flex gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    disabled={!i}
                    aria-label={`Move ${name} earlier`}
                    onClick={() => move(i, i - 1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    disabled={i === items.length - 1}
                    aria-label={`Move ${name} later`}
                    onClick={() => move(i, i + 1)}
                  >
                    <ArrowDown />
                  </Button>
                  <Button
                    id={`remove-added-${id}`}
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Remove ${name}`}
                    onClick={() => {
                      const next = items[i + 1] ?? items[i - 1];
                      files.current.delete(id);
                      setItems(items.filter((item) => item.id !== id));
                      setError("");
                      focusAfterCommit(() =>
                        next
                          ? document.getElementById(`remove-added-${next.id}`)
                          : chooseButton.current,
                      );
                    }}
                  >
                    <X />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Insert files</span>
            <NativeSelect
              aria-label="Insert files"
              value={position}
              onChange={(event) => setPosition(Number(event.target.value))}
            >
              <NativeSelectOption value={pageCount}>At the end</NativeSelectOption>
              <NativeSelectOption value={0}>At the start</NativeSelectOption>
              {Array.from({ length: pageCount - 1 }, (_, i) => (
                <NativeSelectOption key={i} value={i + 1}>
                  After page {i + 1}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </>
      )}
      {!locked && (
        <DialogFooter>
          <Button variant="outline" onClick={cancel}>
            Cancel
          </Button>
          <Button
            disabled={!items.length}
            onClick={() =>
              void apply(
                items.map((item) => files.current.get(item.id)!),
                position,
              )
            }
          >
            Apply
          </Button>
        </DialogFooter>
      )}
    </fieldset>
  );
};

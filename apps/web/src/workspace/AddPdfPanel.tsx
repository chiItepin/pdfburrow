import { useRef, useState } from "react";
import { Button, Input, NativeSelect, NativeSelectOption } from "@repo/core-ui";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { fileAdditionError } from "./resourcePolicy";

export const AddPdfPanel = ({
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
    <fieldset
      disabled={locked}
      className="col-span-full min-w-0 space-y-3 rounded-lg border bg-muted/40 p-3 text-sm"
    >
      <Input
        type="file"
        multiple
        accept=".pdf,application/pdf"
        aria-label="Choose PDFs to add"
        className="hidden"
        ref={picker}
        onChange={({ currentTarget }) => {
          if (currentTarget.files?.length) {
            add(Array.from(currentTarget.files));
          }
          currentTarget.value = "";
        }}
      />
      <Button variant="outline" size="sm" onClick={() => picker.current?.click()}>
        Choose PDFs
      </Button>
      {error && <p role="alert">{error}</p>}
      {items.length > 0 && (
        <>
          <ol className="space-y-2">
            {items.map(({ id, name }, i) => (
              <li key={id} className="border-b pb-1">
                <p className="break-all">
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
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Remove ${name}`}
                    onClick={() => {
                      files.current.delete(id);
                      setItems(items.filter((item) => item.id !== id));
                      setError("");
                    }}
                  >
                    <X />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
          <NativeSelect
            aria-label="Insert PDFs"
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
        </>
      )}
      <div className="flex flex-wrap gap-1">
        <Button
          size="sm"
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
        <Button size="sm" variant="ghost" onClick={cancel}>
          Cancel
        </Button>
      </div>
    </fieldset>
  );
};

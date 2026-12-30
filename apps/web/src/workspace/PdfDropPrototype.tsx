// Throwaway: compare three file-first layouts inside the home workspace via ?variant=A, B or C.
import { Button, FileDropzone, Input } from "@repo/core-ui";
import { FileUp } from "lucide-react";
import { useRef, useState } from "react";
import { PrototypeSwitcher } from "./PrototypeSwitcher";
import { routePath } from "./routes";
import { siteBasePath } from "./site";
import { tools } from "./tools";

type PickerProps = { select: (files: FileList) => void; message: string };

export const VariantA = ({ select, message }: PickerProps) => (
  <FileDropzone
    disabled={false}
    buttonRef={null}
    onAddFiles={select}
    accept=".pdf,application/pdf"
    multiple={false}
    label="Choose a PDF"
    inputLabel="Choose a PDF file"
    regionLabel="Add a PDF"
  >
    <p role="status" className="mt-3 max-w-full text-sm break-all text-muted-foreground">
      {message || "or drag and drop it here"}
    </p>
  </FileDropzone>
);

export const VariantB = ({ select, message }: PickerProps) => {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <div
        className="flex flex-wrap items-center gap-4 rounded-lg border border-dashed bg-muted/30 p-6"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          select(event.dataTransfer.files);
        }}
      >
        <FileUp className="size-6 text-muted-foreground" />
        <span role="status" className="min-w-32 flex-1 break-all">
          {message || "Drop a PDF here"}
        </span>
        <Input
          ref={input}
          className="hidden"
          type="file"
          accept=".pdf,application/pdf"
          aria-label="Choose a PDF file"
          onChange={({ currentTarget }) => {
            if (currentTarget.files?.length) {
              select(currentTarget.files);
            }
            currentTarget.value = "";
          }}
        />
        <Button onClick={() => input.current?.click()}>Choose a PDF</Button>
      </div>
      <h3 className="mt-8 mb-3 font-medium">Or start with a tool</h3>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tools.map(({ route, label, icon: Icon }) => (
          <Button key={route} asChild variant="outline" className="h-14 justify-start gap-3">
            <a href={routePath(route, siteBasePath)}>
              <Icon /> {label}
            </a>
          </Button>
        ))}
      </div>
    </>
  );
};

export const VariantC = (props: PickerProps) => (
  <div className="grid gap-4 lg:grid-cols-[3fr_2fr] lg:gap-8">
    <VariantA {...props} />
    <aside className="lg:border-l lg:pl-8">
      <h3 className="mb-3 font-medium">Working with pages?</h3>
      {tools
        .filter(({ route }) => route === "merge" || route === "split" || route === "remove")
        .map(({ route, label, description, icon: Icon }) => (
          <Button
            key={route}
            asChild
            variant="ghost"
            className="h-auto w-full justify-start gap-3 px-1 py-3 text-left whitespace-normal"
          >
            <a href={routePath(route, siteBasePath)}>
              <Icon />
              <span>
                {label}
                <span className="block font-normal text-muted-foreground">{description}</span>
              </span>
            </a>
          </Button>
        ))}
    </aside>
  </div>
);

const variants = [
  { key: "A", name: "Workspace", view: VariantA },
  { key: "B", name: "Tool grid", view: VariantB },
  { key: "C", name: "Split view", view: VariantC },
] as const;

export const PdfDropPrototype = () => {
  const [key, setKey] = useState(() => new URLSearchParams(location.search).get("variant"));
  const [message, setMessage] = useState("");
  const current = Math.max(
    0,
    variants.findIndex((variant) => variant.key === key),
  );
  const View = variants[current]?.view ?? VariantA;
  const select = (files: FileList) => {
    const file = files[0];
    setMessage(
      files.length === 1 && file && /\.pdf$/i.test(file.name)
        ? `Selected: ${file.name}`
        : "Choose one PDF file.",
    );
  };
  return (
    <section className="py-8">
      <h2 className="mb-5 text-xl font-semibold">Start with a PDF</h2>
      <View select={select} message={message} />
      <PrototypeSwitcher variants={variants} current={current} onChange={setKey} />
    </section>
  );
};

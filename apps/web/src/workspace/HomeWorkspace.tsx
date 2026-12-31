import { Button, Input } from "@repo/core-ui";
import { LockKeyhole } from "lucide-react";
import { PaperTray, ToolArtwork } from "./InkArtwork";
import { useRef } from "react";
import type { ToolRoute } from "./routes";
import { routePath } from "./routes";
import { siteBasePath } from "./site";
import { toolCatalog } from "./tools";
import type { useHomePdf } from "./useHomePdf";
import { useHydrated } from "./useHydrated";

export const HomeWorkspace = ({
  home,
  onNavigate,
}: {
  home: ReturnType<typeof useHomePdf>["selection"];
  onNavigate: (route: ToolRoute) => void;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const hydrated = useHydrated();
  return (
    <section className="@container py-6 md:py-8" aria-labelledby="home-heading">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 id="home-heading" className="text-[clamp(1.9rem,3.8cqw,2.4rem)] leading-[1.16]">
          Start with a PDF
        </h2>
        <span className="flex items-center gap-1.5 text-[0.8rem] text-muted-foreground">
          <LockKeyhole size={13} aria-hidden="true" />
          Files stay on your device
        </span>
      </div>
      <p className="mb-4 max-w-prose text-sm text-muted-foreground">
        PDFBurrow runs in your browser. Fill and sign forms, merge files, or extract pages without
        uploading your documents or creating an account.
      </p>
      <div
        className="flex flex-wrap items-center gap-3.5 rounded-lg border border-dashed border-muted-foreground bg-muted/40 p-[1.15rem] @xl:gap-6 @xl:px-[4%] @xl:py-6"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          home.select(event.dataTransfer.files);
        }}
      >
        <PaperTray />
        <span
          role="status"
          className="min-w-0 flex-1 font-serif text-lg break-all @xl:text-[1.36rem]"
        >
          {home.name || "Drop a PDF here"}
        </span>
        <Input
          ref={input}
          className="hidden"
          type="file"
          accept=".pdf,application/pdf"
          disabled={!hydrated}
          aria-label="Choose a PDF file"
          onChange={({ currentTarget }) => {
            if (currentTarget.files?.length) {
              home.select(currentTarget.files);
            }
            currentTarget.value = "";
          }}
        />
        <Button
          className="h-[2.9rem] w-full px-7 @xl:w-auto"
          disabled={!hydrated}
          onClick={() => (home.name ? home.clear() : input.current?.click())}
        >
          {home.name ? "Remove PDF" : "Choose a PDF"}
        </Button>
      </div>
      {home.error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {home.error}
        </p>
      )}
      <h3 className="mt-8 mb-4 text-xl">
        {home.name ? "Choose a tool for this PDF" : "Or start with a tool"}
      </h3>
      <div className="grid @xl:grid-cols-2 @xl:gap-3.5 @4xl:grid-cols-3">
        {(home.name ? toolCatalog.forPdf() : toolCatalog.all()).map((tool) => (
          <Button
            key={tool.route}
            asChild
            variant="outline"
            className="h-auto min-h-[4.7rem] justify-start gap-4 rounded-none border-0 border-t border-border bg-transparent px-1 py-3 text-left text-lg leading-snug font-normal whitespace-normal after:ml-auto after:content-['→'] hover:border-foreground has-[>svg]:px-1 dark:bg-transparent @xl:min-h-[5.8rem] @xl:rounded-lg @xl:border @xl:p-[1.1rem] @xl:after:hidden @xl:has-[>svg]:px-[1.1rem]"
          >
            <a
              href={routePath(tool.route, siteBasePath)}
              aria-label={`Open ${tool.label}`}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                  return;
                }
                event.preventDefault();
                onNavigate(tool.route);
              }}
            >
              <ToolArtwork tool={tool} />
            </a>
          </Button>
        ))}
      </div>
    </section>
  );
};

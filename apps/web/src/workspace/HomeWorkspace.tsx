import { Button, Input } from "@repo/core-ui";
import { FileUp } from "lucide-react";
import { useRef } from "react";
import type { ToolRoute } from "./routes";
import { routePath } from "./routes";
import { siteBasePath } from "./site";
import { tools } from "./tools";
import type { useHomePdf } from "./useHomePdf";
import { useHydrated } from "./useHydrated";
import { useBrand } from "./brandPrototypeContext";

export const HomeWorkspace = ({
  home,
  onNavigate,
}: {
  home: ReturnType<typeof useHomePdf>;
  onNavigate: (route: ToolRoute) => void;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const hydrated = useHydrated();
  const brand = useBrand();
  return (
    <section className="py-8" aria-labelledby="home-heading">
      {brand?.hero ?? (
        <h2 id="home-heading" className="mb-5 text-xl font-semibold">
          Start with a PDF
        </h2>
      )}
      <div
        data-home-drop=""
        className="flex flex-wrap items-center gap-4 rounded-lg border border-dashed bg-muted/30 p-6"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          home.select(event.dataTransfer.files);
        }}
      >
        {brand?.upload ?? <FileUp className="size-6 text-muted-foreground" aria-hidden="true" />}
        <span role="status" className="min-w-32 flex-1 break-all">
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
      <h3 className="mt-8 mb-3 font-medium">
        {home.name ? "Choose a tool for this PDF" : "Or start with a tool"}
      </h3>
      <div data-home-tools="" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tools
          .filter(({ route }) => !home.name || route !== "images")
          .map(({ route, label, icon: Icon }) => (
            <Button key={route} asChild variant="outline" className="h-14 justify-start gap-3">
              <a
                href={routePath(route, siteBasePath)}
                aria-label={`Open ${label}`}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                    return;
                  }
                  event.preventDefault();
                  onNavigate(route);
                }}
              >
                {brand?.tool ? (
                  brand.tool(route, label)
                ) : (
                  <>
                    <Icon aria-hidden="true" /> {label}
                  </>
                )}
              </a>
            </Button>
          ))}
      </div>
    </section>
  );
};

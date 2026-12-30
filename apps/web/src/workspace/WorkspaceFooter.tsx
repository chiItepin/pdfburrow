import { siteBasePath } from "./site";
import { getPage, pagePath } from "./pageRegistry";

export const WorkspaceFooter = () => (
  <footer className="mt-8 border-t py-6 text-xs leading-relaxed text-muted-foreground [&>p]:max-w-[80ch]">
    <p className="mb-3 text-sm text-foreground">
      PDFBurrow processes your documents in this browser, without uploading them.
    </p>
    <p>
      Files stay in this tab's memory. Refreshing or closing the tab loses your work; original files
      and downloaded copies are unchanged. Browser leave warnings are best effort.
    </p>
    <div className="mt-3 flex flex-wrap gap-x-5 text-sm underline underline-offset-4 [&>a]:py-2 hover:[&>a]:text-foreground">
      <a href="https://github.com/chiItepin/pdfburrow" target="_blank" rel="noreferrer">
        Source code
      </a>
      <a href={pagePath(getPage("privacy"), siteBasePath)} target="_blank" rel="noreferrer">
        Privacy
      </a>
      <a href={pagePath(getPage("notices"), siteBasePath)} target="_blank" rel="noreferrer">
        Licenses/notices
      </a>
      <a href={pagePath(getPage("limits"), siteBasePath)} target="_blank" rel="noreferrer">
        Workload limits
      </a>
    </div>
    <p className="mt-2">These links open in a new tab without discarding your work.</p>
  </footer>
);

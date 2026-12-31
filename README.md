# PDFBurrow

**[Live demo at pdfburrow.com](https://pdfburrow.com/)** · [Privacy](https://pdfburrow.com/privacy/) · [Workload limits](https://pdfburrow.com/limits/)

PDFBurrow is a free, open-source set of PDF tools that runs in your browser.
Your documents stay on your device. No account or upload is required.

## Try it

On [Home](https://pdfburrow.com/), drop PDFs, JPEGs, or static PNGs to create
one working PDF in file order. Each image becomes an auto-oriented A4 page.
Use **Pages > Add files** to insert more files, or select pages to extract or
remove. Download the working copy when you're ready. Originals stay unchanged.

Choose **Continue editing** beside a tool's PDF result to open it on Home
without downloading it first. If you have multiple results, save the others
before continuing. Undo and redo keep up to 20 versions within 50 MiB, with
the original available for Reset.

| Tool                                            | What you can do                                                              |
| ----------------------------------------------- | ---------------------------------------------------------------------------- |
| [Fill & sign](https://pdfburrow.com/forms/)     | Fill standard PDF forms and save an editable copy or flatten it for signing. |
| [Edit PDF](https://pdfburrow.com/sign/)         | Add colored ink, shapes, text boxes, highlights, and visual signatures.      |
| [Personal seal](https://pdfburrow.com/seal/)    | Create or verify a separate proof for an exact PDF file.                     |
| [Merge PDFs](https://pdfburrow.com/merge/)      | Combine whole documents in your chosen order.                                |
| [Split / Extract](https://pdfburrow.com/split/) | Reorder selected pages or export ranges as separate PDFs or a ZIP.           |
| [Remove pages](https://pdfburrow.com/remove/)   | Delete pages and keep the rest in their original order.                      |
| [Images to PDF](https://pdfburrow.com/images/)  | Arrange static JPEG and PNG images and choose a page layout.                 |

Download your results before refreshing or closing the tab. Drafts live in
memory. The browser still requests site assets from the host, so local processing
doesn't guarantee offline access.

**Before signing:** A drawn signature is a visual mark. A personal seal is a
separate proof, not an embedded PDF signature. Finish editing first, keep your
encrypted key and password safe, and verify the signer's fingerprint through
an independent channel. Lost keys and passwords can't be recovered.

PDFBurrow is experimental. Editing tools reject encrypted PDFs, detected digital
signatures, and unsupported forms such as XFA. Check the output before sharing it.

## Architecture

```mermaid
flowchart TD
    Host["Static host"] -->|HTML, CSS, JavaScript| App
    subgraph Browser["On your device"]
        Files["Local PDFs and images"] --> App["React workspace · apps/web"]
        UI["Shared components · packages/core-ui"] --> App
        App <-->|Local jobs and results| Engine["packages/pdf-engine"]
        Engine <--> Workers["Web Workers · validation, previews, export"]
        Engine <--> Crypto["Web Crypto · personal seals"]
        App -->|You choose Download| Output["PDF, ZIP, or JSON"]
    end
```

`useDocumentSession` manages edits, history, and transfers between tools in
memory. The editor and its dialogs share a preview cache via `useDocumentPreview`.

The build prerenders the home and tool pages. The browser activates the
workspace and loads processing code on demand. The [page registry](apps/web/src/workspace/pageRegistry.ts)
drives routing, metadata, structured data, and sitemap generation.

## Run locally

Use Node.js 22.14+ on the 22.x line or Node.js 24.x, with npm.

```sh
npm run setup
npm run dev
```

Open <http://127.0.0.1:5173/>. Refresh manually after changes so a rebuild
doesn't interrupt a draft. Rush manages pnpm and the lockfile. After editing
a package manifest, use `npm run update` instead of `npm install`.

## Validate changes

```sh
npm run check
apps/web/node_modules/.bin/playwright install chromium firefox webkit
npm run test:browser
npm run test:privacy
```

`check` covers formatting, types, lint, unit tests, and the production build.
See [Coding standards](CODING_STANDARDS.md) for package boundaries and conventions.

## Build and self-host

Run `npm run build` followed by `npm run preview` for a local production preview.
For your own domain, set the HTTPS origin without a trailing slash and use the
same base path for both commands:

```sh
export PDFBURROW_SITE_ORIGIN=https://example.org
export PDFBURROW_BASE_PATH=/pdfburrow/
npm run build
npm run preview
```

Serve all of `apps/web/dist` under that path with directory indexes and real
404 responses. The default origin is `https://pdfburrow.com`; override it so
canonical links and the sitemap point to your site. For subpath installs,
reference the generated sitemap from the origin's root `robots.txt`.

[Release guide](RELEASING.md) · [MIT license](LICENSE) · [Third-party notices](https://pdfburrow.com/notices/)

# PDFBurrow

A React + TypeScript local document workspace with **Fill & sign**, **Edit PDF**, **Personal seal**, **Merge PDFs**,
**Split / Extract**, **Remove pages**, and **Images to PDF**. Add visual signatures
and markup, combine whole PDFs, choose or remove pages from one source, or convert
ordered static JPEG/PNG images, then explicitly download
PDFs or a ZIP of multiple outputs.

The [PDFBurrow MVP map](https://github.com/chiItepin/pdfburrow/issues/1) is the
decision index. This workspace implements the three MVP tools, the markup editor,
page removal, and the shared
file-to-download workflow with provisional workload limits. It is an experimental
build, not a broadly verified release. The project is MIT-licensed. The owner-authorized
[experimental release policy](RELEASING.md#experimental-release-policy) permits publication
with disclosed device-coverage, calibration, and contributor-rights review gaps.

## Run locally

Use Node.js 22.14+ on the 22.x line, or Node.js 24.x, with npm available.
The committed bootstrap scripts install pinned Rush and pnpm versions.

```sh
npm run setup
npm run dev
```

Open `http://127.0.0.1:5173/` and choose **Merge PDFs**, or bookmark
`http://127.0.0.1:5173/merge/`. Select **Add PDFs** or drop files, wait
for validation, arrange them with Move up/down or drag, and select
**Merge PDFs**. **Download PDF** appears
after generation; downloads never start automatically.

Merge accepts PDF content only. The native picker's PDF filter is advisory and
some browsers allow selecting other file types; validation rejects PNG/JPEG
images even if renamed to `.pdf`. Selecting an image does not convert it.

Vite is no longer used. React Compiler runs through Babel on app and shared UI
TypeScript, then esbuild bundles it and the local workers;
Tailwind's CLI compiles the shared shadcn theme. Development watches source files
in a separate `.dev` output directory. Refresh manually when ready: source edits
never trigger a reload that could discard a document draft.

React Compiler targets React 19 in both development and production. It optimizes
eligible components and hooks without manual `useMemo`/`useCallback`; unsupported
async cleanup patterns keep their ordinary behavior and are reported in build
diagnostics. The engine remains React-free. File/output stores use lazy state
initialization for stable ownership, not a memoization cache.

## Fill and sign a PDF form

Choose **Fill & sign** or open `forms/` (`#/forms` also works). Add one standard
AcroForm PDF, then edit highlighted controls on the page or switch to **Field list**
for larger, labeled controls. Page navigation and zoom keep multi-page forms usable;
Tab moves between controls and arrow keys choose radio options. Shared fields keep
one value across their page widgets. Checkbox groups with different export values
retain their individual choices: selecting one clears the others, and unchecking
it clears the group.

Text (including multiline), checkboxes, radio buttons and fixed-option dropdowns
are supported. Read-only fields stay locked, text length limits are enforced, and
required fields are marked. Required-field reminders do not block saving an
incomplete form for someone else to finish. Form text uses the local standard PDF
font's Western European character repertoire; unsupported characters produce an
explicit error, never a substituted glyph.

**Generate filled PDF**, then **Download filled PDF**, saves `<source>-filled.pdf`
with real editable fields and their entered values. Original files are unchanged.
Review the result: field fonts and appearances may change, and document-level
features, metadata, accessibility and PDF/A guarantees are not preserved.

For a visual signature, choose **Prepare for visual signature**, confirm **Flatten
copy**, then **Continue to visual signing**. The generated copy's fields become
fixed page content without rasterizing whole pages, and it is passed locally to
the existing annotation editor. Save an editable filled PDF first if needed:
continuing replaces the form draft in this tab. Flattening is not tamper protection;
a visual signature is not a cryptographic signature. The flattened copy can also
be downloaded directly.

Validation rejects XFA, scripted/calculated behavior, digital signature fields,
encrypted PDFs, unsupported field types, custom-entry dropdowns, hidden or
nonprinting controls, fields with no visible counterpart, individually rotated widgets,
controls outside the visible page, and additional annotations or links. It does
not silently remove unsupported controls or flatten as a fallback. Flat/scanned
forms without interactive fields belong in **Edit PDF**, not this tool.
Filling uses the same page-focused preparation as Merge, Split, Remove pages and
form previews: visible widgets repair a stale catalog, and broken references in
discarded accessibility tags do not block otherwise supported forms. Required
page content and resources are still validated and must not be missing. Filling
adds editing-specific checks after that shared preparation; it does not maintain
a separate normalization path.
The provisional limits are 500 fields and 1,000 widgets in addition to the shared
PDF limits; these are not calibrated memory guarantees. Flattened copies must
also fit the signature editor's 20 MiB input limit before handoff.

All values, previews and generated outputs remain in tab memory. Refresh loses
the draft; tool navigation and reset require confirmation. Generation is
cancellable and retains entered values. No upload, account, persistence or
automatic download is introduced.

## Edit PDF

Choose **Edit PDF** on Home or in the sidebar, or open `sign/`.
The compact Menubar groups generation, downloads, and reset under **File**;
history and selected-object edits under **Edit**; drawing, notes, and **Draw signature**
under **Tools**; and page navigation, fit modes, and 25–400% zoom under **View**.
Use **View → Go to page** to jump directly to a page and **View → Zoom level**
to enter a percentage in 1% increments. Active tool, page, and zoom
remain visible beside the menus. The below-page object picker reaches overlapping marks.
Add one supported local PDF. The editor shows one page at a time with page navigation,
Fit page/Fit width, and 25–400% zoom. Original page text is not editable.
Scroll up over the canvas to zoom in at the pointer; scroll down to zoom out.
Mouse wheels, trackpad scrolling, and trackpad pinch gestures zoom only this canvas,
not the browser or surrounding page. Drag empty space in **Select** mode to pan the
zoomed page. **Tools → Hand** pans from anywhere, including over existing marks, without
moving or resizing them. Middle-button dragging pans in any tool; in Hand mode, arrow
keys pan 40 pixels and Shift + arrows pan 160. Click empty space in Select mode to
deselect a mark; panning itself retains the selection and does not create an undo entry.
Read-only result previews remain pannable and zoomable without unlocking markup edits.
Scrollbars and Shift + scroll also pan the zoomed page;
scrolling outside the canvas still moves the workspace normally. Zoom and drag-to-pan pause during
an unfinished drawing or move. Fit modes and the View menu remain keyboard-accessible.

Use the drawing toolbar to add ink, rectangles, ellipses, lines and arrows. Choose a
swatch for new drawings, or use **Select** and pick a swatch to recolor an existing
drawing without changing the default. Ink stays active between strokes.
Add 30%-opacity yellow highlights, multiline text boxes or a drawn visual signature.
Double-click a text box in Select mode or use **Edit → Edit note** to change its text.
Fabric.js renders the drawing layer locally; PDF generation writes vector marks and text.
Select one object to drag, nudge with arrows (Shift: 10 points),
delete, or use **Move / size** for exact PDF-point placement. Ink and signatures scale
proportionally; notes expose text and width. The object picker reaches overlapping marks.
Selected shapes have four corner handles for direct resizing and visible **Smaller**,
**Bigger**, and **Move / size** buttons below the canvas. Ink, lines, arrows and signatures keep their
proportions and stroke width scales with the shape; rectangles, ellipses and highlights resize freely.
Resizing stays inside the page and is one undoable edit. Escape cancels an unfinished
move or resize. Releasing a drag keeps its last visible position instead of recalculating
it from potentially stale release coordinates. Selecting or dragging a mark does not
reset the canvas scroll position. Notes retain fixed-size text and use
**Move / size** to change their width.
If pointer capture or focus ends before release, an existing mark keeps its last visible
move or resize. Escape still discards that unfinished change; interrupted new ink and
highlights are discarded rather than saved as partial marks.
Keyboard alternatives include centered highlights/notes and Space/arrows for drawing ink and shapes.
**Undo/Redo** use completed document edits; text fields retain native editing shortcuts.

The signature pad defaults to **Click to start / click to end**: move without holding
a button, then click again to finish each stroke. Drag and keyboard drawing are also
available. Leaving the pad, losing focus, or Escape cancels only the unfinished stroke;
local stroke history remains separate until **Use signature** inserts one object.
A visual signature is not cryptographic signing, identity verification, or a legal-validity guarantee.

Notes use locally shipped, subset-embedded Liberation Sans Regular at 12 points and
14.4-point line spacing. Preview, wrapping, and export disable kerning and optional
ligatures so glyph spacing stays consistent. NFC-normalized printable ASCII, Latin-1/Extended-A, supported
Western European accents, newlines and common punctuation are checked against font glyphs.
Unsupported characters and visible-page overflow are rejected before saving, not substituted
or clipped. All mark sizes are physical points from the rotated, visible page's top-left,
independent of UI zoom, crop origins, and page-local UserUnit.

Markup additionally rejects **any nonempty page annotation array**, including links,
hidden and nonprinting annotations. Obtain a flattened, noninteractive source externally;
Merge's annotation warning policy is unchanged. Markup still rejects forms. Encryption, digital signatures,
structural/geometry checks and the existing provisional PDF resource limits still apply.
One page preview is rendered at a time with a bounded 1600-pixel maximum dimension;
this is not a calibrated memory guarantee.

Choose **Generate PDF**, then explicitly **Download PDF**.
Generation adds marks to page content without rasterizing whole pages or overwriting the
original. The output is named `<source>-marked.pdf`. Reopening it does not restore editable
objects. Edits and history live only in this tab; refresh closes the draft.
Editing an undownloaded result and **Start over** require confirmation. Start over clears
the PDF, all marks, history and outputs and cannot be undone. Cancellation terminates the local
writer worker and retains the draft. No release, deployment, lossless-preservation or
device-safety guarantee is implied.

## Personal seal

Choose **Personal seal** or open `seal/` (`#/seal` also works). This is separate from
drawn markup: it signs exact final PDF bytes without rewriting the file. Finish any
edits first, then choose the final PDF (at most 20 MiB).

You can replace the selected PDF without discarding an unlocked signing key.
Replacement clears any generated proof and previous verification result.

Create a reusable signing key with a 12-1024-character password, confirmed twice.
Use a long, unique passphrase. Explicitly **Download encrypted key** and confirm
it was saved before **Create proof**. Alternatively, import an existing encrypted
key and unlock it. There is no password or key recovery, account, upload, automatic
download, or browser persistence. The unlocked private key is nonextractable and
retained only in tab memory. Reset, confirmed tool navigation, refresh, or closing
the tab loses it. Clearing references is not forensic memory erasure.
The app requests a best-effort browser leave warning while seal work remains;
browser restrictions may suppress it, so save your encrypted key and proof first.

**Download proof** saves `<source>.proof.json`. Share the unchanged PDF and proof
together; the PDF is already your original file and does not need another download.
Share the full `SHA256:` public-key fingerprint through a separate trusted channel.
Verification accepts the PDF, proof and optional trusted fingerprint. It distinguishes
document mismatch, invalid signature, unconfirmed signer, matching trusted key, and
valid proof from an unexpected key. Verification authenticates the proof before
comparing its signed digest and byte count with the selected PDF.
A valid proof without an independently trusted
fingerprint cannot establish who signed: both PDF and proof could be replaced.
Matching a fingerprint establishes key continuity, not verified personal identity.

The version-1 proof uses ECDSA P-256/SHA-256 (64-byte IEEE P1363 signature).
It signs UTF-8 JSON in the fixed field order `format`, `version`, `algorithm`,
`publicKey`, `document` (in order: `sha256`, `bytes`), `intent`, `nonce`.
`format` is `pdfburrow-personal-seal`; `algorithm` is `ECDSA-P256-SHA256`;
`publicKey` is canonical base64 SPKI; the lowercase hexadecimal document digest
covers every PDF byte; `intent` is exactly `I approve the contents of this PDF.`;
`nonce` is 16 random bytes encoded as lowercase hex. The detached JSON adds a
canonical base64 `signature` field. Verification rejects unsupported fields,
versions, encodings and sizes, and reconstructs the signed record independently
of the supplied JSON property order.

Key backups use PKCS#8 encrypted with AES-256-GCM, a random 16-byte salt and
12-byte IV, a 128-bit authentication tag, and PBKDF2-HMAC-SHA-256 with exactly
600,000 iterations. Versioned metadata and the public key are authenticated as
additional data. Key and proof inputs are bounded to 16 KiB before reading.
This is an experimental custom detached proof format, **not CMS/PAdES or an
embedded signature recognized by PDF readers**. It provides no trusted timestamp,
certificate identity, revocation service, legal-validity or device-safety guarantee.
The seal tool checks only a PDF header and bytes, not page count, document structure,
embedded signatures or content safety; it does not alter existing PDF signatures.
Crypto operations lock tool navigation until completion; they do not offer cancellation.
Passkey/touch-to-seal signing is a subsequent phase, not implemented here.

## Shared workspace

- The responsive shadcn sidebar contains Home and the seven document tools; on
  phones it opens as a keyboard-accessible drawer. The page header uses breadcrumbs,
  with the PDFBurrow wordmark opening the breadcrumb menu on narrow screens. Every navigation entry preserves
  the same discard confirmation and processing lock.
- The sidebar's **Dark mode** switch selects light or dark appearance throughout
  the workspace. The light e-ink theme is the default; only this preference is saved in local
  storage, never documents. If preference storage is unavailable, the switch still
  works for the visit and reports that the choice could not be saved.
  The initial inline script and React share `workspace/theme.ts`. Both use the
  active stylesheet's background for browser chrome, including before hydration.
- On Home, choose or drop PDFs, JPEGs or static PNGs to start one working PDF.
  Images use the Images to PDF defaults (one auto-oriented A4 page per image,
  10 mm margins). Mixed files keep their order and conversion runs locally.
  Zoom in to read small
  text, scroll within the preview, or select the percentage to fit the whole page.
  Zoom changes only the preview, not the downloaded PDF. Home and its dialogs
  share the current page and zoom. A workspace-scoped Zustand store manages
  these settings and version history in memory, without persistence.
  The **File**, **Edit**, **Pages**, **Tools** and **View** menus share commands
  with the direct download, undo, redo and zoom controls. Use Ctrl/Cmd+Z to undo
  and Ctrl/Cmd+Shift+Z to redo while focused in the editor.
  **Pages > Add files** inserts PDFs and images as a single edit in the order
  you choose, at the end or at a specific position.
  **Extract pages** and **Remove pages** open dialogs with the current page
  selected. Toggle thumbnails in the dialog to change the selection.
  **More split options** carries the
  selection into the full split tool. Download the current
  copy at any time. Undo and redo keep up to 20 versions within 50 MiB, retaining
  the original for Reset. Editing an earlier version clears later versions.
  Open a full PDF tool from the editor or sidebar for more options. Choose
  **Continue editing** beside a generated PDF to make it the working copy on
  Home without downloading it first. With one generated result, selecting Home
  or another PDF tool in the sidebar also carries that result forward.
  For multiple results, save any other
  outputs you need before continuing. Personal seal produces a separate proof,
  not a new PDF. If a tool cannot accept the handoff, you keep
  the selection on Home. A rejected transfer to visual signing likewise keeps
  the form and its generated copy. You can also open a tool first, including
  Images to PDF for JPEG or PNG files. Under the configured base, Home is `/`;
  form filling is `forms/`; signing/markup is `sign/`; merge is `merge/`; split/extraction is `split/`;
  page removal is `remove/`;
  JPEG/PNG conversion is `images/`.
  Hash routes `#/`, `#/markup`, `#/merge`, `#/split`, `#/remove`, and `#/images`
  work and are
  normalized to the corresponding path without adding a history entry.
  Unknown tool addresses show a recovery
  screen. URLs and history state identify tools only, never documents or settings.
- There is one in-memory draft, not one draft per tool. Returning to Home
  from a Home-started tool can discard the tool's pending work without losing
  the last applied PDF. Other tool changes and
  browser Back/Forward require confirmation before discarding nonempty work,
  even after a download was requested. Keep working is the safe default.
  Processing/cancellation locks navigation until the worker has stopped.
  Bookmarks and refresh select a tool but never restore a draft.
- Tool settings live in a dedicated right sidebar, toggled from the right end of
  the breadcrumb header. Wide screens dock the independently scrolling panel;
  narrower screens open it as a drawer. Closing it preserves settings. Generation,
  cancellation and downloads stay with the documents.
- Inputs come before settings in reading/tab order. Dragging is optional; keyboard ordering,
  removal, focus restoration, and status announcements remain available.
- `apps/web/src/workspace/tools.ts` defines the tool catalog, including display
  labels, captions and input compatibility. `useToolNavigation` manages routes
  and commits a transfer only when `useDocumentSession` accepts it.
- `useDocumentSession` owns Home edits and tool handoffs. Callers request
  actions rather than manipulating Zustand, worker inputs or history indices.
  `documentHistory` retains the original and bounded undo/redo copies outside
  render state. `useDocumentPreview` shares one page and thumbnail cache
  between the editor and its dialogs.
- `apps/web/src/workspace` owns the file registry, required PDF/image validation queue,
  windowed inputs, preview cache, document job lifecycle, and output/download
  ownership. All six document-editing tools share one draft/job owner and download lifecycle.
  Each feature supplies its operation and settings.
  `core-ui` owns the reusable file dropzone and dialog.
- Shared downloads retain only metadata in React state and keep Blob references
  in the output store. A single output downloads directly as PDF. Multiple outputs
  expose individual downloads plus **Prepare ZIP for all PDFs**, followed by an
  explicit **Download ZIP**. No download starts just because packaging finished.
  Split and separate-image conversion use these multi-output controls; merge still produces exactly one PDF.
- ZIP packaging uses a separate, lazy fflate worker. Cancellation terminates it
  before unlocking, without discarding generated PDFs. Packaging/download errors
  permit explicit retry; editing/reset releases output and ZIP URLs. Filenames are
  sanitized and disambiguated once, so individual names and ZIP entries agree.
- The shared preview queue accepts separate lazy PDF and JPEG/PNG renderers.
  Optional image thumbnails run in a disposable local worker, fit within 144 pixels,
  and never modify originals. Required image decoding and conversion have a separate
  disposable worker; optional previews never establish export support.
- The footer opens local privacy, licenses/notices, and workload-limit disclosures
  in a new tab without discarding work. The build includes the project license,
  third-party license texts, and a versioned inventory; it does not imply a completed
  contributor-rights audit.

`apps/web/src/workspace/resourcePolicy.ts` owns the shared provisional policy:
20 inputs, 20 MiB per input, 50 MiB total inputs, 200 pages per source PDF and
per merged/selected output job, 50 output PDFs totaling 50 MiB, and a 52 MiB ZIP.
Images are limited to 12 million pixels each, 24 million pixels per draft, and
8192 pixels per dimension. PDF page boxes are limited to 14,400 effective points per
dimension, after applying the page-local `UserUnit` scale (default 1);
image-sized output pages are limited to 6144 points per dimension.
One MiB is 1,048,576 bytes; each boundary is inclusive.

These are owner-authorized engineering estimates, not a measured cross-device
baseline. The 20-file admission cap bounds the validation queue; an over-limit
addition is rejected as a whole before any new original is retained. Validation,
generation, split prediction, image previews, and ZIP packaging receive the policy.
PDF previews check raw input bytes, not decoded embedded-image memory.
The registry and output store report retained raw bytes/counts; ZIP progress reports
actual entries and packaging bytes. None measures total browser/decoded memory.
Image header dimensions and aggregate pixel budgets are checked before generation
decoding; decoded dimensions are checked again. These checks do not guarantee
against decoder allocation failure. Originals, parsed/decoded data, outputs, and
ZIP intermediates can coexist. Output-byte checks occur during or after allocation.
Physical-device calibration, measured safety margins, and performance thresholds
remain unverified, but do not block experimental publication. The eight-item preview window remains a bounded UI choice,
not a measured virtualization crossover.

## Merge behavior and limitations

- Each file contributes all its pages in displayed file order. A single PDF is
  also accepted. The writer copies page content, boxes, and rotation rather than
  rasterizing pages. Output naming is `<first-input-stem>-merged.pdf`, with unsafe
  characters replaced and an empty-stem fallback of `document`.
- Required worker validation rejects encrypted, zero-page, unparseable,
  structurally invalid, XFA, unsupported form variants, and detected digitally signed inputs.
  Page-tree checks reject missing/unknown children, repeated or cyclic references,
  inconsistent parents, and incorrect page counts before the writer can silently
  omit pages. Valid nested trees retain inherited page geometry and resources.
  Rejected files remain visible and block merging until retried or removed.
  No password bypass, general repair, or silent skipping is implemented.
  Standard AcroForm text fields, checkboxes, radio buttons, and single-select
  dropdowns stay editable on exported pages, retaining current/default values,
  field flags, names, options, and shared-widget relationships. There is no
  flattening mode or automatic flattened fallback in Merge, Split, Page sets, or
  Remove pages. If field preservation is unsafe, validation or generation fails
  explicitly without publishing a substitute.
  Visible page widgets, rather than a possibly stale catalog field list, define
  the fields to preserve. Current appearances are regenerated and text is fitted
  to field boxes; fonts and appearance can change. Outputs retain vector/text
  content and page geometry. Fields with no widgets on exported pages are excluded;
  remaining widgets of one field share its value. Repeated pages get separate
  widget annotations connected to the same logical field, without copying omitted
  pages through field references. Export options stay aligned with selected widgets.
  Distinct input documents never share a field merely because its name matches:
  merged-name collisions receive deterministic `_2`, `_3`, etc. suffixes on
  the first name segment (for example, `claim.name` becomes `claim_2.name`).
  Field-name hierarchies remain valid rather than storing dotted partial names.
  Password, rich-text, push-button, list/multiselect, scripted/calculated, and
  unsupported text-encoding fields remain blocked rather than silently losing data.
  XFA and digital signatures remain unsupported. Missing references to discarded
  catalog features (such as accessibility tags) do not block a preserved form,
  but the resulting document must pass the original strict structural checks.
  Required page content and resource references are not repaired or ignored.
  Flat PDFs with missing references remain rejected.
- This is page-focused rewriting,
  not lossless preservation. Annotations and visible marks may change or
  disappear; bookmarks, attachments, metadata, accessibility, and PDF/A guarantees
  are not preserved. Editable-form behavior is disclosed on file cards;
  review downloaded PDFs. Original files
  are unchanged. Detection is not exhaustive.
- Optional first-page thumbnails do not establish export support or replace validation.
  Form thumbnails use the same local preparation path as generation, in a
  cancellable worker. A preview queue reuses its prepared copy across visible
  pages and releases it with the queue; originals remain in the file registry.
- File cards use shared shadcn Attachment components with uncropped page previews.
  Queued, rendering, paused, and failed previews have distinct feedback.
  **Retry preview** queues only that thumbnail without restarting an in-flight
  preview or changing validation or input order. Validation
  retry remains a separate action.
- PDF.js image decoders for JBIG2/CCITT scans and JPEG 2000 are shipped locally
  with their license texts in `assets/pdfjs/`, in both development and production.
  The no-WebAssembly preview mode still requires these JavaScript decoder assets;
  omitting them can produce blank thumbnails for otherwise valid scanned PDFs.
- One required validation and one optional preview run at a time. Eight inputs
  are displayed per view; only that view's thumbnails are retained. This UI bound
  is not a measured workload limit or virtualization threshold. Drop an input on
  **Previous files** or **Next files** to move it to the adjacent view's nearest
  position; repeat to move farther. Navigation happens on drop, not while hovering,
  so the native drag source stays mounted. Move up/down also works across views.
- Generation pauses previews and locks editing. Cancel stops its disposable
  worker, then restores the unchanged draft. No elapsed-time generation cutoff
  or automatic retry is used.
- Spinner indicates indeterminate validation, rendering, startup, and saving;
  page-copy Progress uses the complete validated page count, not a per-input
  percentage. Shared ZIP progress counts packaged PDFs. Reduced motion retains
  static loading indicators and status text.
- Sonner announces successful generation and download requests, not every file
  or reorder. Actionable errors and cancellation status remain inline. A download
  request does not prove that the browser saved the file.
- Editing clears previous output, with confirmation if no download was requested.
  Start over confirms nonempty work and releases app-held resources without
  changing originals or downloaded files. This is not forensic erasure.
- Refreshing/closing the tab loses memory-only work; leave warnings are best
  effort. There are no document uploads or automatic document persistence.
  Static hosting receives application-asset requests. Offline/PWA operation is
  not promised.

**Experimental:** provisional limits are enforced but have not been calibrated
across the complete browser/device matrix. Complex inputs may still exhaust browser
memory below those limits. The full PDF fixture matrix, physical devices,
aggregate parsed-memory accounting, and scheduling calibration remain evidence gaps tracked by
[Validate the MVP and prepare GitHub Pages release](https://github.com/chiItepin/pdfburrow/issues/10).

## Split / Extract behavior

Open `split/` under the configured base and add exactly one source PDF. Multi-file drops are rejected, not
silently reduced to the first file. The same validation as merge applies.
Remove the source or start over to choose another PDF.

- **Selected pages:** toggle numbered pages, Select all, or Clear. Pages are unique
  and exported in the arranged thumbnail order, initially source order, regardless of click order.
  Use drag handles (mouse, press-and-hold touch, or keyboard), Earlier/Later, or Reset page order.
  Unselecting a page does not reset its position. Ordering applies only to selected-page
  extraction; other modes keep their existing rules. Eight source pages and
  their optional previews are shown at a time; moving between views preserves selections.
  A preview failure does not block validation or generation.
  Failed page previews can be retried without changing the selection or arrangement.
  Drop on Previous/Next pages or use Earlier/Later to reorder across views.
  Dragging uses the maintained `@dnd-kit/react` 0.5.0 package, with native checkbox
  controls kept separate from drag handles.
- **Custom ranges:** add inclusive Start/End page rows and order them with Move up/down.
  Combine ranges into one PDF (default), or create one PDF per row. Overlaps and
  repeated rows intentionally repeat pages, with a visible warning.
- **Fixed page-count groups:** choose a whole number from 1 through the source page
  count. Consecutive groups retain a shorter final group.
- **Every page:** create one PDF per source page, in source order.
- **Page sets** (optional under **Choose an operation**): every page starts as a
  separate PDF. Select any pages and choose **Group into one PDF** to combine them;
  pages are not duplicated. Grouping pages already together preserves the other
  members. **Separate pages** restores individual PDFs. **Your downloads** shows
  the number of PDFs and labels each by its source pages (for example, **Pages 1 + 3**
  or **Page 2**), not an internal set number. Source page cards show only their
  original page numbers and previews, without PDF membership labels.
  Grouping and separating pages show Sonner confirmations after the change is
  applied; pending or cancelled discard confirmations do not report success.
  Pages in each PDF follow the arranged thumbnail order.
  Each PDF has its own **Download PDF** button: that click generates only that PDF
  locally and requests its download. There is no bulk-generation or ZIP step in
  this operation. Validation still applies.
  Switching operations retains sets for the same source; changing sources clears
  them. Selected pages remains the default operation.

Page set downloads use page-based names such as `<source>-pages-1-3.pdf` or
`<source>-page-2.pdf`, with the shared filename sanitizer. For groups above eight
pages, filenames use the count and first exported page, such as
`<source>-20-pages-from-1.pdf`, to avoid long page lists. Internal identities remain
stable but are not shown. Only the latest generated set is retained for download retries; other sets
are generated when requested. If a download request fails, its PDF stays available
and clearing it requires confirmation. A ready PDF can be downloaded again if the
browser did not save it; a download request is not proof of a saved file.
Generation/cancellation locks editing and navigation. Cancellation or failure preserves
sets without publishing partial outputs. The existing job limits apply to the clicked
set, not the number of conceptual sets: a supported source above 50 pages can still
expose individual page sets without generating 50-plus outputs at once.

Bounded numeric controls have no comma-separated expression grammar. Incomplete,
reversed, fractional and out-of-bounds settings disable generation and remove the
previous prediction; inline guidance explains what to correct. The React-free selection
planner validates again in the generation worker. Before processing, it supplies exact
output counts, filenames and page counts, including repetitions. Predictions and output
downloads are windowed to eight entries without limiting the number of outputs.

Combined selections use `<source>-extracted.pdf`; separate outputs use
`<source>-split-001.pdf`, with indexes expanding beyond three digits. A single split
output retains its numbered name and downloads directly, without a ZIP. Multiple outputs
offer individual PDFs plus an explicitly prepared `<source>-split.zip`; ZIP entries match
individual filenames. Sanitization and collision handling follow the shared download rules.
Leading dots and spaces are stripped from source stems before predicting or generating filenames.
Reserved device stems such as `CON.foo` are prefixed with `_`. Planning, generation, PDF downloads,
and ZIP naming share the same sanitizer so retention does not change predicted names.

Generation is a lazy local worker and rewrites pages without rasterizing them. Cancellation
terminates the worker and retains source/settings; a failed job never publishes partial outputs.
Editing clears generated outputs, with confirmation when downloads remain unrequested.
Changing tools, removing the source or resetting cannot carry selections into another document.
`PdfLimits` can enforce selected-page totals (including repetitions), output count and aggregate
output bytes. The split page limit applies to selected output pages, not the source's full page
count; source byte limits and full structural validation still apply.
The app supplies the shared provisional policy; a separate source-page cap remains
in force even when extracting one page. These are not measured production limits. No size-target
splitting, compression, repair, encrypted-PDF support, or remote fallback is added.

## Remove pages behavior

Open `remove/` under the configured base and add one PDF. This tool reuses the
source picker, validation, optional page previews, selection planner, local split
worker and explicit download lifecycle.

Checked pages are marked **Will remove**; unchecked pages are marked **Will keep**.
Selections persist across the eight-page preview windows. **Select all** and
**Clear** apply to the entire source, not just the visible window. At least one
page must be selected for removal and at least one must remain; empty selections
and removing every page show guidance and disable generation.

The remaining pages are saved in their original source order as one
`<source>-removed.pdf`, with the shared filename sanitizer and no ZIP step.
Predictions count the kept pages. Page sizes, boxes, rotations, and content are
copied without rasterization; the same PDF preservation limitations and
unsupported-input rules apply as for split/extract. The original PDF is unchanged.
Cancellation and errors retain the source and selection for retry. Editing, source
replacement, tool changes, and reset use the existing confirmation and resource
cleanup rules. Nothing is uploaded or downloaded automatically.

## Images to PDF behavior

Open `images/` under the configured base and add static JPEG or PNG files. Content inspection and required
worker decoding determine support, not the extension or MIME label. Valid
mislabeled images show a format-mismatch notice; unsupported content, corrupt or
undecodable images, invalid dimensions, and animated PNGs remain visible and
block generation until retried successfully or removed. Animated PNGs must be
exported as a still image externally; no frame is silently selected.
PNG chunk checksums, the compressed pixel stream, scanline lengths/filters
(including interlacing), and JPEG end markers are checked rather than trusting
permissive browser decoding to detect truncation. PNG integrity checking requires
local decompression-stream support; missing capabilities fail explicitly.

- Each input produces one page in displayed file order. Reorder with Move up/down
  or drag, including across the eight-item input windows. Rotate left/right in
  90-degree steps after EXIF orientation correction, including mirrored EXIF variants.
  Thumbnails show the corrected image and manual rotation, not a paper-layout proof.
- Defaults are one combined PDF, A4, Auto orientation per image, and 10 mm margins.
  Letter, Portrait/Landscape overrides, and 0/20 mm margins are also available.
  Auto uses landscape only when the corrected/rotated image is wider than tall.
  Images are centered and fit fully with equal margins: no clipping or stretching.
  Small images may be enlarged for placement, which does not manufacture detail.
- Image size makes pages at exactly 96 pixels per inch (0.75 PDF points per pixel).
  It ignores embedded DPI, margins, and orientation overrides. Rotation swaps page
  dimensions. Large inputs may create physically large pages.
- The worker decodes one image at a time, composites transparency onto white, and
  normalizes the corrected/rotated browser pixels to lossless PNG at native pixel
  dimensions before embedding. JPEG inputs are not lossily recompressed, but are
  not retained as original JPEG streams; resulting PDFs may be substantially larger.
  There is no downsampling or compression fallback. This is not a guarantee of
  universal color-profile, bit-depth, or metadata preservation.
- Combined output is `<first-image-stem>-images.pdf`. Separate output uses
  `<image-stem>-converted.pdf` with the shared sanitizer and deterministic collision
  suffixes. Multiple outputs use an explicitly prepared `<first-image-stem>-images.zip`
  whose entries match individual filenames. A single separate output retains its
  `-converted.pdf` name and downloads directly without a ZIP.
- Conversion locks editing and stops optional previews. Cancel terminates the
  worker before unlocking and retains images, ordering, rotations, and settings.
  Failures never publish partial PDFs. Edit/reset/navigation use shared safe
  confirmations; reset releases originals, previews, outputs, and ZIP resources
  and restores default image settings. Nothing downloads automatically.
- `ImageLimits` supports input counts/bytes, per-image and total decoded pixels,
  maximum pixel dimension, output page dimensions in points, and output counts/bytes.
  Passed limits are checked before expensive work where possible and fail with
  actionable errors rather than resizing. Production numeric values remain
  uncalibrated; large images can still exhaust browser memory.

Browser coverage inspects real PDF page/placement geometry, all eight EXIF
variants and every manual quarter-turn, mirrored content, transparency, embedded
300-DPI metadata, tiny and tall/wide images, and native embedded RGB bytes against
browser-decoded pixels. It also covers combined/separate PDF and ZIP naming,
failures, cancellation, explicit downloads, and 20 reset cycles with worker/URL
cleanup. Chromium, Firefox, WebKit, and mobile emulation are evidence for those
test builds, not a verified physical-device or current/previous-major matrix.
No HEIC, WebP, TIFF, animated PNG, collage, free-angle rotation, custom margin,
or background-color support is added.

## Repository guide

**[CODING_STANDARDS.md](CODING_STANDARDS.md)** owns coding conventions: focused
modules, descriptive arrow functions, minimal comments, package entry barrels,
React/shadcn practices, dependency boundaries, formatting, and lint rules.
Components use PascalCase `.tsx` filenames; other project-owned JS/TS sources,
tests, and build scripts use camelCase, enforced by lint. Conventional config
names and dotted test/worker suffixes are retained.

| Package               | Responsibility                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------- |
| `apps/web`            | React app, shared workspace, merge/split/removal/image views and hooks, and build scripts |
| `packages/core-ui`    | Shared shadcn primitives, reusable compositions, utilities, and theme                     |
| `packages/pdf-engine` | React-free PDF/image validation/generation, previews, ZIP packaging, and workers          |
| `packages/tooling`    | Shared TypeScript, ESLint, and formatter tooling                                          |

Rush owns installation and `common/config/rush/pnpm-lock.yaml`. Do not run
`npm install` or `pnpm install` at the root or inside packages.

```sh
# After changing the owning package manifest:
npm run update

# Preview and generate a shared shadcn primitive:
npm run ui:add -- button --dry-run
npm run ui:add -- button --yes
```

Predeclare any new dependency in `core-ui` and run `npm run update` before
generation. Review generated imports, keep internal imports relative, and expose
approved primitives through `core-ui`'s barrel. Do not overwrite customizations.

## Validate and format

```sh
npm run format
npm run check
apps/web/node_modules/.bin/playwright install chromium firefox webkit
npm run test:browser
npm run test:privacy
```

`check` runs Prettier verification, type/lint checks, unit and workspace contract
tests, and a production build. Browser tests use separate production and
development servers on ports 4173 and 4174. Concurrent worktrees can select distinct
`PDFBURROW_TEST_PORT` and `PDFBURROW_TEST_DEV_PORT` values; existing servers are never reused.

Pull requests run `npm run check` in a read-only, non-deploying workflow. This
includes preparation-owner lint rules and acceptance/rejection checks for every
PDF preparation policy. Adding a policy without compatibility expectations fails
the check. Cloudflare deploys automatically on pushes to `main`; the PR workflow does not configure
required merge checks or change repository permissions.

Tests inspect real output counts/order, all page boxes/rotation, decoded
text/vector streams, every-page render equivalence, keyboard/focus behavior,
local workers, error recovery, cancellation, download retry, and repeated
merge/download/reset and ZIP packaging cycles with worker/URL cleanup assertions.
Shared download tests use a test-only consumer of the common hooks, never a hidden
production conversion tool. Routing tests cover direct links, refresh, manual
hash changes, guarded Back/Forward, safe discard, and processing locks. Synthetic
fixtures and Chromium mobile emulation do not establish complete compatibility,
physical-device memory budgets, or release-level privacy evidence.

`test:privacy` runs the production artifact through allowlisted request tracing and
real cached-worker processing with the browser network disabled. It covers merge,
split, page removal, JPEG/PNG conversion, PDF/ZIP downloads, corrupt input, injected cancellation,
reset, and repeated jobs. macOS WebKit offline emulation currently blocks local Blob
reads; that case is explicitly skipped and remains an evidence gap, not a passing
offline result. Physical Safari must be checked separately. This does not promise
offline startup, persistence, or a PWA.

On success it writes `apps/web/dist/release-evidence.json` with per-file SHA-256
hashes, a combined artifact digest, commit/dirty-worktree status, host and browser
versions, fixture hashes, request traces, test outcomes, disclosed evidence gaps,
and pending publication checks.
Report schema version 2 separates nonblocking `evidenceGaps` from verification-related
`pending` entries and identifies the `experimental` release policy.
It rejects a base-path mismatch or artifact mutation during collection and removes
stale evidence before running. A rebuild removes old evidence. The report always
states that device calibration and contributor-rights
review remain unverified under the experimental policy;
passing these synthetic scenarios is not a universal non-egress proof.
Browser/output and privacy suites are development diagnostics, not Worker
publication gates. Delivery retains format/type/lint/unit checks, the static build,
distributed notices, and commit tracking in Workers Builds.

Every build generates `LICENSE.txt`, `third-party-notices.txt`, and
`license-inventory.json` from actual emitted JavaScript inputs, retained legal
comments, Tailwind CSS, copied shadcn components, and PDF.js decoder notices.
Unknown package licenses and missing license texts fail the build; there are no
inferred-license fallbacks. Packages removed by tree shaking are excluded from the
distributed inventory. Contributor-rights review remains unverified; the owner
removed separate confirmation as an experimental-publication prerequisite.
The `react-remove-scroll-bar@2.3.8` archive omits its license file; the build
supplements only that exact MIT-licensed version with the upstream text retained
in `apps/web/licenses/reactRemoveScrollBar.txt`. Its pinned upstream source and
text hash are recorded in the inventory. A different version still requires review.

Merge workflow and downloaded-artifact checks run in Playwright's Chromium,
Firefox, and WebKit, plus Chromium mobile emulation. These browser builds are
not evidence for the complete current/previous-major or physical-device matrix.
The preservation fixtures include subset-embedded Greek/Cyrillic/accented text,
mixed page boxes, rotations and user units, ordinary vectors, an image-only scan,
and warning-bearing links/attachments. An independent PDF.js reader checks the
download's exact text and every page's rendered pixels against the sources;
annotation rendering is excluded because annotation preservation is not promised.
Synthetic six-page JBIG2 and CCITT scan fixtures also check actual thumbnail
pixels and same-origin decoder loading in production and development; no user
documents are included in the fixture set.
The test-only font comes from PDF.js's installed `standard_fonts`, with its
`LICENSE_LIBERATION`; fontkit and the fixture font are not added to application assets.

`tests/fixtures` contains generated, non-user PDFs: actual RC4-encrypted documents
with an empty and a nonempty opening password, and a detached CMS-signed document.
PDF.js independently opens the encrypted fixtures with the expected credentials;
the app rejects both, with no password/bypass path. Regenerate these fixtures with
`node tests/fixtures/generateProtectedPdfs.mjs` when needed (requires OpenSSL).
The generator verifies the detached signature and removes its temporary private
key. The self-signed certificate is test data, not a trusted identity; these cases
do not establish exhaustive encryption/signature detection. The normal test run
uses the saved fixtures and does not require OpenSSL.

Split checks cover every approved mode, arranged selected pages, ordered/repeated ranges, exact predictions,
single-page sources, invalid settings, cancellation, source rejection, and repeated
PDF/ZIP/reset cycles. PDF.js independently compares downloaded text, geometry and
every rendered page with the source, including repeated pages. Unit checks also
generate 1,001 separately named PDFs and verify their ZIP entries. These synthetic
cases do not replace the release fixture/device matrix or measured memory limits.
Page ordering checks exercise pointer and keyboard drag/drop, Escape cancellation,
touch handles, cross-window moves, selection persistence, and reset, including the
page order inside downloaded PDFs.
Removal checks cover exact kept-page order, empty/all-page guards, single-page and
unsupported sources, preview failures, cancellation/retry, safe navigation, repeated
worker/URL cleanup, and independent PDF.js text/pixel/geometry comparisons.

## Production build and base paths

```sh
npm run build
npm run preview
```

The default base is `/`. The production output is `apps/web/dist`.
The preview server gives built assets a ten-minute cache lifetime, like a static
host, so warmed-worker network-blocking checks use the real browser cache.
HTML/disclosures and all development files remain uncached; no service worker is added.
For a self-hosted subpath:

```sh
PDFBURROW_BASE_PATH=/pdfburrow/ PDFBURROW_SITE_ORIGIN=https://your-domain.example npm run build
PDFBURROW_BASE_PATH=/pdfburrow/ PDFBURROW_SITE_ORIGIN=https://your-domain.example npm run test:browser
PDFBURROW_BASE_PATH=/pdfburrow/ PDFBURROW_SITE_ORIGIN=https://your-domain.example npm run preview
```

Build and preview must use the same base; preview rejects a mismatch. A plain
`npm run build` restores the default root output. Worker URLs resolve beside
the emitted modules under `assets/`; build scripts explicitly bundle each worker
and keep generation and preview capability entries separate and lazy.

The local server serves only the generated output, never repository source.
For self-hosting, serve all of `apps/web/dist`, including the three static disclosure
pages, tool directories, `404.html`, `sitemap.xml`, `robots.txt`, and `assets/`,
under the same base path used during build. Serve directory `index.html` files
and real 404 responses for unknown paths; no SPA rewrite to the homepage is needed.
The host receives ordinary asset requests and may
log them; visitors' documents are processed locally. Self-hosting does not provide
an offline-startup or PWA guarantee.
Development and production outputs are separate. Production deployments should
replace the output directory atomically and revalidate fixed-name entry assets
rather than applying immutable caching to them.

### Search indexing

The build prerenders the same React home and empty tool workspaces into HTML,
including headings, tool guides, and normal navigation links. JavaScript activates
local processing; a no-JavaScript notice explains that requirement. The PDF engines
remain lazy and no document data is rendered or persisted.

Each page has a unique title, description, canonical URL, and Open Graph/Twitter
metadata. Home and tool pages also expose factual WebSite/SoftwareApplication
structured data, without invented ratings or reviews. Unknown tools are marked
`noindex`. The sitemap includes only the home, four tools, and three disclosures,
never hash fragments or error pages. Client navigation keeps metadata aligned with
the accepted route, including when a discard confirmation is cancelled.

`apps/web/src/workspace/pageRegistry.ts` is the typed source of truth for page
paths, metadata, React or HTML-template sources, legacy bookmarks, structured-data
types, and indexing policy. Routing, prerendering, canonical URLs, and sitemap
generation consume it. Add a page definition there and supply its React UI or
public HTML template; the build does not maintain a second route list or
special-case disclosure names. Only React pages are passed to the React renderer.
The client hydrates that same tree using its emitted registry route, then applies
legacy hash bookmarks. Theme preferences, responsive layouts, and browser capability
checks use matching server snapshots during hydration before reading browser state,
so the initial HTML is reused without false unsupported-browser warnings.

`PDFBURROW_SITE_ORIGIN` defaults to `https://pdfburrow.com` and must be an
HTTPS origin with no trailing slash, path, credentials, query, or fragment.
Together with `PDFBURROW_BASE_PATH`, it controls canonical and sitemap URLs.
Self-hosted builds must set their own origin rather than canonicalizing
to the upstream site.

Search engines read `robots.txt` only at the origin root. The generated file works
directly for root deployments; for a project subpath such as `/pdfburrow/`, submit
the corresponding sitemap URL in the site's search-console
property or reference it from the origin owner's root `robots.txt`. Do not deploy
a blocking root robots policy. Sitemap submission and live indexing require a
published, reachable site and owner-controlled search-console access; a local build
does not establish indexing or Core Web Vitals.

The engine uses pdf-lib 1.17.1 (MIT), PDF.js 5.7.284 (Apache-2.0), and fflate 0.8.2
(MIT). The owner selected MIT for PDFBurrow, attributed to PDFBurrow contributors.
The build includes the project license and third-party redistribution notices;
contributor rights still require owner confirmation before release. The shadcn
attribution is retained in `packages/core-ui/NOTICE.txt`.

See [RELEASING.md](RELEASING.md) for Cloudflare Worker delivery, verification and recovery.

No backend, analytics, document persistence, or Office engine is included.
On-device processing is the primary product promise; it does not
imply offline availability or an absence of hosting requests. For the original
licensing and privacy decisions, see
[Decide licensing, privacy claims, and release readiness](https://github.com/chiItepin/pdfburrow/issues/7).

# Coding standards

This is the canonical home for repository coding style, conventions, and
implementation guidelines. Keep these rules here, not in `AGENTS.md`.
The owner's current direction supersedes the earlier Vite architecture decision:
use React, TypeScript, shadcn/ui, and a small esbuild build; do not add Vite.

## Small interfaces, substantial implementations

- Keep files focused on one responsibility. Prefer files around 50-200 lines;
  reconsider the boundary before exceeding 250. Do not split code arbitrarily to
  hit a number, or replace a god component with a god hook.
- Keep `App` as composition. UI components render and report intent; dedicated
  modules own draft editing, validation, execution, previews, and downloads.
- Prefer deep modules: a small public API hides meaningful implementation and
  resource management. Do not make callers coordinate library internals.
- Avoid speculative abstractions, generic frameworks, pass-through services, and
  global mutable state. Extract a boundary when it owns behavior or a lifecycle,
  not just because two lines can be moved into a file.

## Names, functions, and types

- Prefer named arrow-function bindings, including React components and hooks.
  Use descriptive verbs such as `validatePdf`, `removeFile`, and `requestDownload`.
  Use `use` for hooks, PascalCase for components/types, camelCase for values,
  and PascalCase for every `.tsx` filename, including generated UI primitives
  and the `Main.tsx` entry. Use camelCase for all project-owned non-component
  source, test, and build-script filenames: `usePdfDraft.ts`, `workerClient.test.mjs`,
  and `buildOptions.mjs`, never snake_case or kebab-case.
  ESLint's `repo-filenames/tsx-pascal-case` and
  `repo-filenames/non-component-camel-case` rules enforce these conventions.
  Conventional `.test`, `.spec`, `.worker`, `.config`, and `.d` suffixes are allowed;
  names such as `eslint.config.mjs` and `playwright.config.ts` stay unchanged.
  Do not rename generated/vendor files such as the Rush bootstrap scripts.
- Prefer self-explanatory code over comments. Comments are rare and explain a
  non-obvious constraint, third-party workaround, or invariant, never narrate code.
  JSDoc needed to type-check JavaScript tooling is appropriate. Retain license
  notices and upstream attribution.
- Keep TypeScript strict. Use discriminated unions for state and outcomes,
  `import type` for types, and readonly contracts where mutation is not intended.
  Avoid `any`, double casts, and unchecked assertions; narrow values explicitly.
- Prefer `const`, early returns, strict equality, explicit braces, and simple
  control flow. Do not silently accept invalid inputs or catch errors without
  reporting a useful failure at the owning boundary.

## Packages and imports

- Import shared UI from the explicit `@repo/core-ui` barrel. It exports only the
  supported components/utilities; the stylesheet is a separate side-effect entry.
- Use `@repo/pdf-engine` for types and capability barrels
  `@repo/pdf-engine/merge`, `@repo/pdf-engine/split`, `@repo/pdf-engine/images`, `@repo/pdf-engine/preview`,
  `@repo/pdf-engine/image-preview`, and `@repo/pdf-engine/bundle` for lazy runtime APIs.
  `@repo/pdf-engine/markup` owns local markup validation/generation workers;
  `@repo/pdf-engine/markup-layout` owns shared note measurement and physical-point object geometry.
  `@repo/pdf-engine/forms` owns AcroForm validation and filled/flattened generation
  in a disposable local worker. Form values and page-widget geometry are type-only
  root exports; field filling must not eagerly load the PDF writer.
  All PDF editing capabilities use `loadValidatedPdf` for structural checks and
  form normalization. Filling uses its `"fill"` policy, which applies
  editing-specific constraints to the shared prepared document; do not add raw
  validation bypasses or make each tool coordinate form repair independently.
  Source lint enforces preparation ownership: only `pdf.ts` loads original PDFs
  and calls `preparePdfDocument`; only `preparePdfDocument.ts` calls structural
  inspection, form normalization, and fill-only preparation checks. PDF creation,
  optional rendering, and exact-byte personal seals remain separate.
  Protected functions retain their canonical named exports. Runtime alias exports
  and function-value captures are prohibited in both their defining modules and
  permitted importers.
  `formHandlingPolicies` is the single list of preparation policies. Every policy
  must have explicit acceptance and rejection expectations in
  `tests/preparationPolicies.test.mjs`, including required-content rejection.
  The non-deploying pull-request workflow runs `npm run check`, including these
  ownership rules and policy expectations. Only pushes to `main` deploy the Worker.
  Do not combine preview libraries and PDF generation in an eager root barrel.
  `@repo/pdf-engine/selection` is a lightweight, React-free planner shared by the
  split settings preview and worker; it does not load PDF libraries on the main thread.
  `@repo/pdf-engine/filename` is the dependency-free sanitizer shared by planning,
  generation, and download storage. Keep filename normalization in this single implementation.
  `@repo/pdf-engine/image-layout` owns lightweight image geometry and output naming
  without importing browser decoders or PDF generation libraries.
- `@repo/pdf-engine/personal-seal` owns the versioned detached proof and encrypted-key
  formats using Web Crypto, without parsing or rewriting PDFs.
  `@repo/pdf-engine/personal-seal-policy` exposes dependency-free input limits so
  eager UI validation does not load the cryptographic capability. `web/src/seal` owns
  tab-only keys, input/output buffers, explicit JSON downloads, and navigation locking.
  Do not present an included proof key as trusted without an independently supplied
  fingerprint, or reuse PDF-output naming for JSON key/proof files.
- Use explicit named exports in package/feature entry barrels. Avoid `export *`,
  barrels in every folder, cross-package `/src/` imports, and internal imports
  through the package's own barrel (which can create cycles).
- Dependency direction is `web -> core-ui` and `web -> pdf-engine`. Shared UI
  does not know about PDFs; the engine does not import React or UI.
  `tooling` is development-only. Workers are private build entries.

## React and UI

- Use shadcn/ui primitives from `core-ui` and its shared theme, variants, spacing,
  and focus styles. Do not introduce competing component libraries or duplicate
  buttons/dialog styling inside features.
- Form controls use shared shadcn components: `Input` for text, passwords and file
  inputs, `Label` for labels, `RadioGroup`/`RadioGroupItem` for radio choices, and the
  corresponding shadcn checkbox, textarea and select primitives when needed.
  Add a missing primitive before implementing the feature; matching theme classes
  on a raw HTML control is not a substitute. Native elements belong inside shared
  primitives, not feature JSX. Semantic containers such as `form`, `fieldset` and
  `legend` remain appropriate. Preserve names, keyboard behavior, refs and disabled
  states when composing controls.
- Generate primitives into `packages/core-ui/src/primitives`; review generated
  imports and expose approved additions through the package barrel. Keep
  PDF-specific views in the app, reusable compositions in `core-ui`.
- Hooks must respect React's recommended lint rules. Effects synchronize with
  external systems and clean up their work; derive state during rendering when
  possible. Keep original files and output buffers outside render state.
- React Compiler owns render memoization. Do not manually import `useMemo` or
  `useCallback`; lint rejects them. Use lazy state initialization or refs for
  persistent resource ownership, not memoization as a lifecycle guarantee.
  Do not weaken cleanup/error handling to make code optimizable: unsupported
  compiler patterns retain ordinary React behavior and produce build diagnostics.
- Every action must work by keyboard without dragging. Preserve focus, safe
  confirmation defaults, noninterrupting progress, and descriptive accessible
  names. Optional previews must not become required validation.

## Build and resource ownership

- Rush owns dependency installation and the lockfile. Change the owning package
  manifest, then run `npm run update`. Never install at the repository root.
- Babel runs React Compiler on app and shared UI TypeScript before esbuild bundles
  it, in both development and production. The React-free engine and worker entries
  bypass the compiler; lazy capabilities and emitted asset URLs remain separate.
  Tailwind's
  CLI builds the shared stylesheet. Development uses watched builds and manual
  refresh, not automatic reload that could discard a document draft.
- Support both `/pdfburrow/` and `/` via `PDFBURROW_BASE_PATH`. Keep assets and
  workers same-origin and base-aware; never add a remote processing fallback.
- Each resource has an owner and cleanup path: the app retains originals and
  output URLs; the engine owns workers; preview requests are separately released.
  Cancellation must stop execution and reject late results before restoring edits.

## Formatting, linting, and evidence

- Prettier owns formatting: two spaces, semicolons, double quotes, trailing commas,
  parenthesized arrow parameters, LF, and a 100-column target. Run `npm run format`.
- `npm run format:check` and `npm run lint` enforce formatting, recommended
  JavaScript/TypeScript rules, React Hooks, JSX accessibility, and package
  boundaries, PascalCase TSX filenames, and camelCase non-component filenames.
  Generated/vendor files and lockfiles
  are not hand-reformatted.
- Tests must verify observable behavior and real PDF artifacts, not only a success
  state. Cover failures, cancellation, downloads, focus, repeated jobs, worker
  cleanup, and both development and production asset loading.
- Run `npm run check` and `npm run test:browser` before handing off changes.
  Do not claim broad compatibility or measured resource safety without evidence.

import type { tools } from "./tools";

const paper = "var(--background)";

export const Wordmark = ({ compact = false }: { compact?: boolean }) => (
  <span className="inline-flex items-center gap-2 font-serif text-[1.05rem] leading-none font-semibold tracking-[-0.04em] md:text-[1.18rem]">
    <svg className="size-[1.55rem]" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M3 6 14 9v20L3 26zM17 9l12-6v20l-12 6z" />
      <path d="M6 2l10 3 7-3-8 5z" opacity=".65" />
    </svg>
    <span className={compact ? "max-[380px]:hidden" : undefined}>PDFBurrow</span>
  </span>
);

export const PaperTray = () => (
  <svg
    className="w-26 shrink-0 @xl:w-35"
    viewBox="0 0 164 104"
    fill={paper}
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <defs>
      <pattern id="ink-hatch" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M-1 1L1-1M0 4L4 0M3 5L5 3" strokeWidth=".8" />
      </pattern>
    </defs>
    <path d="M19 94h126m-110 4h78m7 0h9" strokeWidth="1" />
    <path d="M28 87V38h36l9 9h62v40Z" fill="url(#ink-hatch)" />
    <g transform="rotate(-12 76 58)">
      <path d="M46 79V16h55v63Z" />
      <path d="M53 23h22m-22 5h14" />
    </g>
    <g transform="rotate(9 91 50)">
      <path d="M61 83V6h48l14 14v63Z" />
      <path d="M109 6v14h14" fill="url(#ink-hatch)" />
      <path d="M70 15h16m-16 5h10m-10 27h42m-42 5h32" strokeWidth="1.2" />
      <text
        x="69"
        y="41"
        fill="currentColor"
        stroke="none"
        fontFamily="Georgia,serif"
        fontWeight="bold"
        fontSize="18"
      >
        PDF
      </text>
    </g>
    <path d="M28 93l-9-35h44l8 7h26l8-7h40l-10 35Z" />
    <path d="M28 93l-9-35h5l9 31h103l-1 4Z" fill="url(#ink-hatch)" strokeWidth="1" />
    <path d="M75 75h15" strokeWidth="3" />
    <path d="M26 28l-7-6m12 0-3-9m-8 22-10-2m127 5 9-5m-6 12 12-1" fill="none" />
  </svg>
);

type Route = (typeof tools)[number]["route"];
const drawings = {
  forms: (
    <>
      <path d="M8 4h24v31H8zM13 10h13m-13 4h8M13 20h5v5h-5zM21 22h6" />
      <path d="M18 33q6-10 6-6t6 0l-1 4 8-1" fill="none" />
    </>
  ),
  markup: (
    <>
      <path d="M3 31q12-15 9-6t6 1l-1 5 6-1M5 36h30" fill="none" />
      <path d="M15 23 29 5q2-3 5 0t1 5L21 28l-8 3zM15 23l6 5M27 8l6 5" />
      <path d="m13 31 2-5 3 3Z" fill="currentColor" />
    </>
  ),
  seal: (
    <>
      <path d="m13 24-5 13 8-4 3 5 3-13m4-1 6 13-8-4-3 4" />
      <circle cx="20" cy="16" r="13" />
      <circle cx="20" cy="16" r="9" strokeDasharray="1 2.5" />
      <path d="m15 16 3 3 7-7" fill="none" />
    </>
  ),
  merge: (
    <>
      <path d="M3 4h14v17H3zM23 4h14v17H23zM7 9h6m14 0h6" />
      <path d="M10 16v9h20v-9M20 25v11m-5-5 5 5 5-5" fill="none" />
    </>
  ),
  split: (
    <>
      <path d="M4 4h32v32H4zM9 10h6m-6 5h5m11-5h6m-6 5h5" />
      <path d="M20 1v38" strokeDasharray="2 3" />
      <path d="M15 26H7l3-3m-3 3 3 3m15-3h8l-3-3m3 3-3 3" fill="none" />
    </>
  ),
  remove: (
    <>
      <path d="M6 5h24v30H6zM12 12h12m-12 5h12m-12 5h6" />
      <circle cx="29" cy="28" r="9" fill="currentColor" />
      <path d="M25 28h8" stroke={paper} />
    </>
  ),
  images: (
    <>
      <path d="m4 12 26-9 8 23-26 9z" />
      <path d="M3 13h29v23H3z" />
      <circle cx="11" cy="20" r="2.5" />
      <path d="m4 32 8-6 5 4 7-10 8 10v5H4Z" fill="var(--muted)" />
    </>
  ),
};
const captions = {
  forms: "Complete form fields",
  markup: "Add signatures, notes and highlights",
  seal: "Seal or verify a document",
  merge: "Combine files in order",
  split: "Save pages as separate PDFs",
  remove: "Keep only the pages you need",
  images: "Turn JPEGs and PNGs into a PDF",
};

export const ToolArtwork = ({ route, label }: { route: Route; label: string }) => (
  <>
    <svg
      className="size-[2.2rem]"
      viewBox="0 0 40 40"
      fill={paper}
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {drawings[route]}
    </svg>
    <span>
      {label}
      <small className="mt-1 block font-sans text-[0.8rem] leading-snug text-muted-foreground">
        {captions[route]}
      </small>
    </span>
  </>
);

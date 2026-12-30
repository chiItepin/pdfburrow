export const brandStyles = /* css */ `
  html[data-brand] {
    --ring:var(--primary); --accent:var(--muted); --secondary:var(--muted);
    --secondary-foreground:var(--foreground);
    --input:color-mix(in srgb,var(--foreground) 42%,var(--background));
    --border:color-mix(in srgb,var(--foreground) 15%,var(--background));
    --muted-foreground:color-mix(in srgb,var(--foreground) 68%,var(--background));
    --sidebar:color-mix(in srgb,var(--muted) 52%,var(--background));
    --display:'Helvetica Neue',Arial,sans-serif;
  }
  [data-brand] [data-slot=sidebar-header] > div, [data-brand] .brand-wordmark {
    font:600 1.18rem/1 var(--display); letter-spacing:-.04em;
  }
  [data-brand] :is([data-slot=sidebar-header],.brand-wordmark) svg {
    width:1.55rem; height:1.55rem; color:var(--primary);
  }
  [data-brand] [data-slot=sidebar-menu-button][data-active=true] {
    color:var(--primary); background:color-mix(in srgb,var(--primary) 10%,var(--sidebar));
  }
  [data-brand] [data-workspace-scroll] {scroll-padding-bottom:5rem}
  [data-brand] footer {padding-bottom:5rem; margin-top:2rem; border-top:1px solid var(--border)}
  [data-brand] footer p:not(:first-child) {max-width:80ch}
  [data-brand] [data-workspace-content] {container-type:inline-size}
  [data-brand] [data-workspace-content] h2 {font-family:var(--display);letter-spacing:-.025em}
  [data-brand] .brand-heading {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.55rem;margin-bottom:1.25rem}
  [data-brand] .brand-heading h2 {font-size:clamp(1.55rem,3.3cqw,2rem);line-height:1.16}
  [data-brand] .brand-heading span {display:flex;align-items:center;gap:.4rem;color:var(--muted-foreground);font-size:.8rem}
  [data-brand] [data-home-drop] {background:var(--card);border-color:color-mix(in srgb,var(--primary) 45%,var(--border))}
  [data-brand] [data-home-drop] > svg, [data-brand] [data-home-tools] svg {color:var(--primary);stroke-width:1.65}
  [data-brand] [data-home-tools] a {background:var(--card); border-color:var(--border); white-space:normal;line-height:1.3;box-shadow:none}
  [data-brand] [data-home-tools] a:hover {background:var(--muted);border-color:var(--primary)}
  [data-brand] [data-home-drop] ~ h3 {font-size:.88rem; color:var(--muted-foreground)}
  [data-brand] nav[aria-label="Prototype variants"] {background:#24262a;color:#fafafa;border:1px solid #ffffff35;box-shadow:0 3px 14px #0002}
  [data-brand] nav[aria-label="Prototype variants"] span {width:6rem;font-size:.8rem}
  @media(max-width:767px) {
    [data-brand] .brand-wordmark {display:flex;align-items:center;gap:.4rem;font-size:1.05rem}
    [data-brand] [data-slot=sidebar-inset] header {padding-inline:.65rem;gap:.45rem}
    [data-brand] [data-slot=sidebar-inset] h1 {font-size:.84rem}
    [data-brand] [data-workspace-content] > section:has(.brand-heading) {padding-top:1.6rem}
  }
  @container (max-width:30rem) {
    [data-brand] [data-home-drop] {padding:1.15rem;gap:.85rem}
    [data-brand] [data-home-drop] button {width:100%}
    [data-brand] [data-home-tools] {grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}
    [data-brand] [data-home-tools] a {padding:.7rem;gap:.55rem;font-size:.84rem}
  }

  html:is([data-brand=A],[data-brand=D]) {
    --display:Georgia,'Times New Roman',serif;
  }
  html[data-brand=A] {
    --background:#faf8f4; --foreground:#292621; --card:#fffefa; --muted:#eeeae3;
    --primary:#864b30; --primary-foreground:#fffefa; --radius:.58rem;
  }
  html.dark[data-brand=A] {
    --background:#1c1b1a; --foreground:#f2eee7; --card:#242321; --muted:#302e2b;
    --primary:#dfb390; --primary-foreground:#251b13;
  }
  [data-brand=A] [data-workspace-content] h2 {font-weight:400;font-size:1.55rem}
  [data-brand=A] .brand-heading #home-heading {font-size:clamp(1.85rem,3.8cqw,2.4rem)}
  [data-brand=A] [data-home-drop] {padding-block:1.8rem}
  [data-brand=A] [data-home-tools] a {height:4.25rem}
  [data-brand=A] [data-home-tools] a:after {content:'↗';margin-left:auto;font-size:.9rem;opacity:.52}
  @container (max-width:30rem) {
    [data-brand=A] [data-home-tools] a {height:5.1rem;flex-direction:column;align-items:flex-start;justify-content:center;position:relative}
    [data-brand=A] [data-home-tools] a:after {position:absolute;right:.8rem;top:.75rem}
  }

  html[data-brand=B] {
    --background:#fff; --foreground:#182132; --card:#fff; --muted:#eef2f7;
    --primary:#305da4; --primary-foreground:white; --radius:.44rem;
  }
  html.dark[data-brand=B] {
    --background:#15181e; --foreground:#edf1f8; --card:#1b2029; --muted:#252d39;
    --primary:#9cbcee; --primary-foreground:#10213e;
  }
  [data-brand=B] [data-slot=sidebar-menu-button][data-active=true] {box-shadow:inset 2px 0 var(--primary);border-radius:0}
  [data-brand=B] [data-home-drop] {border-style:solid;background:var(--sidebar);padding-block:1rem}
  [data-brand=B] [data-home-tools] {grid-template-columns:repeat(2,minmax(0,1fr));column-gap:2rem;row-gap:0}
  [data-brand=B] [data-home-tools] a {border:0;border-top:1px solid var(--border);border-radius:0;background:transparent;padding-inline:.25rem}
  [data-brand=B] [data-home-tools] a:hover {background:var(--muted)}
  [data-brand=B] [data-home-tools] a:after {content:'›';margin-left:auto;color:var(--muted-foreground);font-size:1.15rem}
  [data-brand=B] [data-home-drop] ~ h3 {font:600 .72rem monospace;text-transform:uppercase;letter-spacing:.09em}
  @container (max-width:33rem) {
    [data-brand=B] [data-home-tools] {grid-template-columns:1fr}
    [data-brand=B] [data-home-tools] a {height:3rem}
  }

  html[data-brand=C] {
    --display:'Avenir Next',system-ui,sans-serif;
    --background:#f7f9f8; --foreground:#20332e; --card:white; --muted:#e8eeeb;
    --primary:#2e695a; --primary-foreground:white; --radius:1rem;
  }
  html.dark[data-brand=C] {
    --background:#141c1c; --foreground:#edf4f2; --card:#1c2626; --muted:#263333;
    --primary:#a0cabb; --primary-foreground:#162e28;
  }
  [data-brand=C] [data-home-drop] {flex-direction:column;justify-content:center;text-align:center;padding:1.6rem}
  [data-brand=C] [data-home-drop] span {flex:none;max-width:100%;font-weight:500}
  [data-brand=C] [data-home-drop] button {width:auto;padding-inline:1.6rem;border-radius:2rem}
  [data-brand=C] [data-home-tools] {grid-template-columns:1fr;gap:.5rem}
  [data-brand=C] [data-home-tools] a {height:3rem}
  [data-brand=C] [data-home-tools] a svg {width:1.1rem;height:1.1rem}
  @container (min-width:42rem) {
    [data-brand=C] section:has(> .brand-heading) {
      display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);grid-template-rows:auto auto 1fr;column-gap:2rem;
    }
    [data-brand=C] .brand-heading {grid-area:1/1/2/3}
    [data-brand=C] [data-home-drop] {grid-area:2/1/4/2}
    [data-brand=C] .brand-heading ~ h3 {grid-area:2/2;margin-top:0}
    [data-brand=C] [data-home-tools] {grid-area:3/2}
    [data-brand=C] [data-home-drop] + [role=alert] {grid-area:4/1}
  }

  html[data-brand=D] {
    --background:#f3f2ed; --foreground:#191a18; --card:var(--background);
    --muted:#e4e3dd; --sidebar:#ecebe5; --primary:var(--foreground);
    --primary-foreground:var(--background); --radius:.32rem;
    --border:color-mix(in srgb,var(--foreground) 32%,var(--background));
  }
  html.dark[data-brand=D] {
    --background:#1b1c1a; --foreground:#eeede7; --muted:#30312e; --sidebar:#21221f;
  }
  [data-brand=D] [data-slot=sidebar-wrapper], [data-brand=D] aside[data-slot=sidebar] > div {border-radius:0}
  [data-brand=D] [data-slot=sidebar-menu-button][data-active=true] {background:var(--foreground);color:var(--background)}
  [data-brand=D] [data-slot=sidebar-menu-button], [data-brand=D] [data-workspace-content] :is(h3,[data-slot=button]) {
    font-family:var(--display);font-size:1rem;
  }
  [data-brand=D] [data-workspace-content] h2 {font-weight:400;font-size:1.55rem}
  [data-brand=D] .brand-heading #home-heading {font-size:clamp(1.9rem,3.8cqw,2.4rem)}
  [data-brand=D] [data-home-drop] {
    border:1px dashed var(--muted-foreground);border-radius:.4rem;padding:1.5rem 4%;
    background:color-mix(in srgb,var(--muted) 42%,var(--background));gap:1.5rem;
  }
  [data-brand=D] [data-home-drop] .paper-tray {width:8.75rem;flex:none}
  [data-brand=D] [data-home-drop] > span {font:1.36rem var(--display)}
  [data-brand=D] [data-home-drop] button {border-radius:.25rem;padding-inline:1.75rem;height:2.9rem}
  [data-brand=D] [data-home-drop] ~ h3 {color:var(--foreground);font-size:1.25rem;font-weight:400;margin-bottom:1rem}
  [data-brand=D] [data-home-tools] {grid-template-columns:repeat(2,minmax(0,1fr));gap:.85rem}
  [data-brand=D] [data-home-tools] a {
    background:none;border:1px solid var(--border);border-radius:.35rem;gap:1rem;
    padding:1.1rem;height:auto;min-height:5.8rem;font-weight:400;text-align:left;font-size:1.12rem;
  }
  [data-brand=D] [data-home-tools] a svg {width:2.2rem;height:2.2rem}
  [data-brand=D] [data-home-tools] small {display:block;font: .8rem/1.35 system-ui,sans-serif;color:var(--muted-foreground);margin-top:.22rem}
  [data-brand=D] [data-home-tools] a:hover {background:var(--muted);border-color:var(--foreground)}
  [data-brand=D] [data-slot=button] {box-shadow:none;transition:none}
  [data-brand=D] nav[aria-label="Prototype variants"] {background:var(--background);color:var(--foreground);box-shadow:none;border:1px solid var(--foreground);border-radius:.25rem}
  @media(max-width:767px) {
    [data-brand=D] [data-workspace-scroll] {margin-bottom:4.75rem}
    [data-brand=D] footer {padding-bottom:1.5rem}
  }
  @container (min-width:56rem) {
    [data-brand=D] [data-home-tools] {grid-template-columns:repeat(3,minmax(0,1fr))}
  }
  @container (max-width:36rem) {
    [data-brand=D] [data-home-tools] {gap:0;grid-template-columns:1fr}
    [data-brand=D] [data-home-tools] a {min-height:4.7rem;padding:.8rem .25rem;border:0;border-radius:0;border-top:1px solid var(--border)}
    [data-brand=D] [data-home-tools] a:after {content:'→';margin-left:auto;font-size:1.1rem}
    [data-brand=D] [data-home-drop] {padding:1.15rem;gap:.85rem}
    [data-brand=D] [data-home-drop] .paper-tray {width:6.5rem}
    [data-brand=D] [data-home-drop] > span {min-width:0;font-size:1.12rem}
    [data-brand=D] [data-home-drop] button {width:100%}
  }
`;

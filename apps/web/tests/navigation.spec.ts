import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { downloadSplit, generateSplit } from "./fixtures/splitHelpers";
import { imageFixture } from "./fixtures/imageFixtures";
import { closeToolSidebar, navigateToTool, openToolSidebar } from "./fixtures/workspaceNavigation";

const menu = async (page: Page, group: string, label: string) => {
  await page.getByRole("menubar").getByRole("menuitem", { name: group, exact: true }).click();
  await page.getByRole("menuitem", { name: label, exact: true }).click();
};

const choosePdf = async (page: Page, name = "private-document.pdf") => {
  const document = await PDFDocument.create();
  document.addPage([300, 400]);
  await page.locator('input[type="file"]').setInputFiles({
    name,
    mimeType: "application/pdf",
    buffer: Buffer.from(await document.save()),
  });
};

const addPdf = async (page: Page) => {
  await choosePdf(page);
  await expect(page.getByText("Output: one PDF, 1 page, in the order above.")).toBeVisible();
};

test("Home zoom enlarges the page inside its viewport and resets to fit", async ({ page }) => {
  await page.goto("./");
  await choosePdf(page);
  await expect(page.getByRole("heading", { name: "private-document.pdf" })).toBeFocused();
  const preview = page.getByRole("region", { name: "Page preview" });
  const image = preview.getByRole("img", { name: "Preview of page 1" });
  await expect(image).toBeVisible();
  await image.evaluate((element: HTMLImageElement) => element.decode());
  const height = () => image.evaluate((element) => element.getBoundingClientRect().height);
  const original = await height();
  const zoom = page.getByRole("group", { name: "Preview zoom" });
  await zoom.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(height).toBeGreaterThan(original * 1.2);
  await expect(zoom).toContainText("125%");
  await expect.poll(() => preview.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await zoom.getByRole("button", { name: "Fit page" }).click();
  await expect.poll(height).toBe(original);
  await expect(zoom.getByRole("button", { name: "Zoom out" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await zoom.getByRole("button", { name: "Zoom in" }).click();
  await menu(page, "File", "Close document");
  await expect(page.getByRole("button", { name: "Choose files" })).toBeFocused();
  await choosePdf(page, "another.pdf");
  await expect(zoom).toContainText("Fit page");
});

test("Home converts images and inserts a mixed batch as one undoable edit", async ({ page }) => {
  await page.goto("./");
  const portrait = await imageFixture(page, "portrait.jpg", 80, 120, "image/jpeg");
  const landscape = await imageFixture(page, "landscape.png");
  const doc = await PDFDocument.create();
  doc.addPage([320, 440]);
  const pdf = {
    name: "middle.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await doc.save()),
  };
  await page.getByLabel("Choose PDF, JPEG or PNG files").setInputFiles(portrait);
  await expect(page.getByText("Page 1 of 1")).toBeVisible();
  await menu(page, "Pages", "Add files");
  await page.getByLabel("Choose files to add").setInputFiles([landscape, pdf, portrait]);
  await page.getByLabel("Insert files").selectOption("0");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.getByText("Page 1 of 4")).toBeVisible();
  const output = await PDFDocument.load((await downloadSplit(page, "Download")).bytes);
  expect(output.getPages().map((item) => Math.round(item.getWidth()))).toEqual([
    842, 320, 595, 595,
  ]);
  await menu(page, "View", "Go to page...");
  await page.getByRole("spinbutton", { name: "Page number" }).fill("3");
  await page.getByRole("button", { name: "Go", exact: true }).click();
  await expect(page.getByText("Page 3 of 4")).toBeVisible();
  await menu(page, "View", "Fit width");
  await expect(page.getByRole("group", { name: "Preview zoom" })).toContainText("Fit width");
  await page.getByRole("button", { name: "Undo", exact: true }).press("Control+z");
  await expect(page.getByText("Page 1 of 1")).toBeVisible();
  await menu(page, "Edit", "Redo");
  await expect(page.getByText("Page 3 of 4")).toBeVisible();
  await menu(page, "File", "Open file...");
  await page
    .getByLabel("Open PDF or image")
    .setInputFiles({ name: "bad.png", mimeType: "image/png", buffer: Buffer.from("invalid") });
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByText("Page 3 of 4")).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeEnabled();
});

test("a failed Home edit preserves the current PDF and redo history", async ({ page }) => {
  await page.goto("./");
  await choosePdf(page, "source.pdf");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await menu(page, "Pages", "Add files");
  await choosePdf(page, "appendix.pdf");
  await button("Apply").click();
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  await button("Undo").click();
  await expect(page.getByText("Page 1 of 1")).toBeVisible();
  await menu(page, "Pages", "Add files");
  await page.getByLabel("Choose files to add").setInputFiles({
    name: "invalid.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("not a PDF"),
  });
  await button("Apply").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
  await button("Cancel").click();
  await expect(page.getByRole("status")).toHaveText("source.pdf");
  await expect(button("Undo")).toBeDisabled();
  await button("Redo").click();
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  const artifact = await downloadSplit(page, "Download");
  expect((await PDFDocument.load(artifact.bytes)).getPageCount()).toBe(2);
});

test("Home chains page edits and a tool result without intermediate downloads", async ({
  page,
}) => {
  const downloads: string[] = [];
  page.on("download", (file) => downloads.push(file.suggestedFilename()));
  await page.goto("./");
  const source = await PDFDocument.create();
  for (const width of [310, 320, 330]) {
    source.addPage([width, 400]);
  }
  await page.getByLabel("Choose PDF, JPEG or PNG files").setInputFiles({
    name: "contract.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await source.save()),
  });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(page.getByRole("img", { name: "Preview of page 1" })).toBeVisible();
  await button("Zoom in").click();
  await button("Page 2").click();
  const warning = "Source metadata is not guaranteed to be preserved.";
  await expect(page.getByText(warning, { exact: true })).toBeVisible();
  const previewUrl = await page.getByRole("img", { name: "Preview of page 2" }).getAttribute("src");
  await menu(page, "Pages", "Remove pages");
  const removal = page.getByRole("dialog", { name: "Remove pages" });
  await expect(removal.getByText(warning, { exact: true })).toBeVisible();
  await expect(removal.getByRole("img", { name: "Preview of page 2" })).toHaveAttribute(
    "src",
    previewUrl!,
  );
  await expect(removal).toContainText("Remove: 2");
  await expect(removal).toContainText("125%");
  await removal.getByRole("button", { name: "Zoom in" }).click();
  await button("Apply").click();
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  await expect(button("Fit page")).toHaveText("150%");
  await expect(button("Undo")).toBeFocused();
  await button("Undo").click();
  await expect(page.getByText("Page 2 of 3")).toBeVisible();
  await button("Redo").click();
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  const appendix = await PDFDocument.create();
  appendix.addPage([340, 400]);
  await menu(page, "Pages", "Add files");
  await page.getByLabel("Choose files to add").setInputFiles({
    name: "appendix.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await appendix.save()),
  });
  await button("Apply").click();
  await expect(page.getByText("Page 3 of 3")).toBeVisible();
  await menu(page, "Pages", "Extract pages");
  await page
    .getByRole("dialog", { name: "Extract pages" })
    .getByRole("button", { name: "Page 2", exact: true })
    .click();
  await button("More split options").click();
  await expect(page.getByRole("checkbox", { name: "Page 2", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Page 3", exact: true })).toBeChecked();
  await generateSplit(page);
  await button("Continue editing").click();
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
  await expect(button("Fit page")).toHaveText("150%");
  expect(downloads).toEqual([]);
  const artifact = await downloadSplit(page, "Download");
  expect(
    (await PDFDocument.load(artifact.bytes)).getPages().map((item) => item.getWidth()),
  ).toEqual([330, 340]);
  await menu(page, "Edit", "Reset");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await menu(page, "Pages", "Extract pages");
  await button("Apply").click();
  await expect(page.getByText("Page 1 of 1")).toBeVisible();
  await expect(button("Redo")).toBeDisabled();
  await page.getByRole("menuitem", { name: "Pages", exact: true }).click();
  await expect(page.getByRole("menuitem", { name: "Remove pages" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(button("Download")).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("Home inserts reordered files and protects the last page during multi-page removal", async ({
  page,
}) => {
  await page.goto("./");
  const pdf = async (name: string, widths: number[]) => {
    const doc = await PDFDocument.create();
    for (const width of widths) {
      doc.addPage([width, 400]);
    }
    return { name, mimeType: "application/pdf", buffer: Buffer.from(await doc.save()) };
  };
  await page
    .getByLabel("Choose PDF, JPEG or PNG files")
    .setInputFiles(await pdf("main.pdf", [300, 310]));
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await menu(page, "Pages", "Add files");
  const dialog = page.getByRole("dialog", { name: "Add files" });
  await expect(dialog).toBeVisible();
  await page
    .getByLabel("Choose files to add")
    .setInputFiles([await pdf("a.pdf", [320]), await pdf("b.pdf", [330])]);
  await button("Remove a.pdf").press("Enter");
  await expect(button("Remove b.pdf")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button("Choose files")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Pages", exact: true })).toBeFocused();
  await menu(page, "Pages", "Add files");
  await expect(
    page
      .locator("[data-workspace-content]")
      .getByRole("link", { name: /Merge PDFs|Split|Remove pages/ }),
  ).toHaveCount(0);
  await page
    .getByLabel("Choose files to add")
    .setInputFiles([await pdf("a.pdf", [320]), await pdf("b.pdf", [330, 340])]);
  await button("Move b.pdf earlier").click();
  await page.getByLabel("Insert files").selectOption("1");
  await button("Apply").click();
  await expect(page.getByText("Page 2 of 5")).toBeVisible();
  const widths = async () =>
    (await PDFDocument.load((await downloadSplit(page, "Download")).bytes))
      .getPages()
      .map((item) => item.getWidth());
  expect(await widths()).toEqual([300, 330, 340, 320, 310]);
  await menu(page, "Pages", "Remove pages");
  const removal = page.getByRole("dialog", { name: "Remove pages" });
  for (const number of [1, 3, 4, 5]) {
    await removal.getByRole("button", { name: `Page ${number}`, exact: true }).click();
  }
  await expect(button("Apply")).toBeDisabled();
  await removal.getByRole("button", { name: "Page 4", exact: true }).click();
  await button("Apply").click();
  await expect(page.getByText("Page 1 of 1")).toBeVisible();
  expect(await widths()).toEqual([320]);
});

test("the sidebar carries a finished Home result directly into the next PDF tool", async ({
  page,
}) => {
  await page.goto("./");
  await choosePdf(page);
  await navigateToTool(page, "Merge PDFs");
  await choosePdf(page, "appendix.pdf");
  await expect(page.getByText("Output: one PDF, 2 pages, in the order above.")).toBeVisible();
  await page.getByRole("button", { name: "Merge PDFs", exact: true }).click();
  await expect(page.getByRole("button", { name: "Continue editing" })).toBeVisible();
  await navigateToTool(page, "Remove pages");
  await expect(page.getByRole("checkbox", { name: "Page 2", exact: true })).toBeVisible();
  await page.goBack();
  await page.getByRole("button", { name: "Keep working" }).click();
  await navigateToTool(page, "Home");
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.getByText("Page 1 of 1")).toBeVisible();
});

test("leaving an unfinished tool restores the last applied Home document", async ({ page }) => {
  await page.goto("./");
  await choosePdf(page);
  await navigateToTool(page, "Merge PDFs");
  await expect(page.getByText("Output: one PDF, 1 page, in the order above.")).toBeVisible();
  await page.goBack();
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("private-document.pdf");
  await expect(page.getByText("Page 1 of 1")).toBeVisible();
});

test("Home carries an extensionless PDF into a tool without exposing its name in history", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.getByRole("button", { name: "Choose files" })).toBeEnabled();
  await choosePdf(page, "private-document");
  await expect(page.getByRole("status")).toHaveText("private-document");
  await expect(page.getByRole("link", { name: "Open Images to PDF" })).toHaveCount(0);
  await navigateToTool(page, "Merge PDFs");
  await expect(page).toHaveURL(/\/merge\/$/);
  await expect(page.getByText("Output: one PDF, 1 page, in the order above.")).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain(
    "private-document",
  );
});

test("Home keeps the selection and route when Personal seal rejects a file", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("button", { name: "Choose files" })).toBeEnabled();
  await page.getByLabel("Choose PDF, JPEG or PNG files").setInputFiles({
    name: "empty.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.alloc(0),
  });
  await menu(page, "Tools", "Personal seal");
  await expect(page.getByRole("alert")).toContainText("Choose a nonempty PDF");
  await expect(page.getByRole("status")).toHaveText("empty.pdf");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Free PDF tools");
  await menu(page, "File", "Close document");
  await choosePdf(page);
  await navigateToTool(page, "Personal seal");
  await expect(page).toHaveURL(/\/seal\/$/);
  await expect(page.getByText("private-document.pdf", { exact: false })).toBeVisible();
});

test("an unavailable PDF worker leaves the selected file on Home", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "Worker", { value: undefined }));
  await page.goto("./");
  await expect(page.getByRole("button", { name: "Choose files" })).toBeEnabled();
  await choosePdf(page);
  await navigateToTool(page, "Merge PDFs");
  await expect(page.getByRole("alert")).toContainText("cannot run the local PDF worker");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Free PDF tools");
  await expect(page.getByRole("status")).toHaveText("private-document.pdf");
});

test("Home accepts a PDF drop and keeps it when an incompatible tool change is cancelled", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.getByRole("button", { name: "Choose files" })).toBeEnabled();
  const transfer = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(["%PDF-"], "dropped.pdf", { type: "application/pdf" }));
    return data;
  });
  await page
    .getByText("Drop PDFs or images here")
    .dispatchEvent("drop", { dataTransfer: transfer });
  await transfer.dispose();
  await navigateToTool(page, "Images to PDF");
  await page.getByRole("button", { name: "Keep working" }).click();
  await expect(page.getByRole("status")).toHaveText("dropped.pdf");
  await menu(page, "File", "Close document");
  await expect(page.getByRole("link", { name: "Open Images to PDF" })).toBeVisible();
});

test("tool-first entry, bookmarks and local disclosures are truthful and base-aware", async ({
  page,
  request,
}) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Free PDF tools");
  await expect(page.getByRole("button", { name: "Choose files" })).toBeEnabled();
  await page.getByRole("link", { name: "Open Merge PDFs" }).click();
  await expect(page).toHaveURL(/\/merge\/$/);
  await expect(page.getByRole("heading", { name: "Merge PDFs", exact: true })).toBeFocused();
  await expect(page.getByRole("link", { name: "Privacy", exact: true })).toHaveAttribute(
    "target",
    "_blank",
  );
  for (const name of ["privacy", "notices"]) {
    const response = await request.get(`./${name}/`);
    expect(response.status()).toBe(200);
    expect(await response.text()).not.toContain("%BASE_PATH%");
  }
  await page.goto("./#/split");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Split / Extract");
  await expect(page.getByRole("button", { name: "Add PDF", exact: true })).toBeEnabled();
  await expect(page.locator('input[type="file"]')).not.toHaveAttribute("multiple");
  await page.goto("./#/images");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Images to PDF");
  await page.goto("./#/unknown?filename=private.pdf");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tool not found");
  await expect(page).toHaveURL(/\/404\.html$/);
});

test("tool changes keep work by default and discard it only after confirmation", async ({
  page,
}) => {
  await page.goto("./#/merge");
  await addPdf(page);
  const home = page.getByRole("link", { name: "Home", exact: true });
  await navigateToTool(page, "Home");
  await expect(page.getByRole("button", { name: "Keep working" })).toBeFocused();
  await expect(page).toHaveURL(/\/merge\/$/);
  await page.keyboard.press("Escape");
  const trigger = page.getByRole("button", { name: "Open sidebar", exact: true });
  await expect((await trigger.isVisible()) ? trigger : home).toBeFocused();
  await expect(page.locator("[data-workspace-content]").getByRole("listitem")).toHaveCount(1);
  await navigateToTool(page, "Split / Extract");
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(page).toHaveURL(/\/split\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await navigateToTool(page, "Merge PDFs");
  await expect(page.locator("[data-workspace-content]").getByRole("listitem")).toHaveCount(0);
  expect(page.url()).not.toContain("private-document");
  expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain(
    "private-document",
  );
});

test("Back and Forward preserve history entries when a dirty navigation is refused", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Open Merge PDFs" }).click();
  await addPdf(page);
  await page.goBack();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page).toHaveURL(/\/merge\/$/);
  await page.getByRole("button", { name: "Keep working" }).click();
  await page.goBack();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(page).toHaveURL(new URL("./", test.info().project.use.baseURL).href);
  await page.goForward();
  await expect(page).toHaveURL(/\/merge\/$/);
  await expect(page.locator("[data-workspace-content]").getByRole("listitem")).toHaveCount(0);
  await navigateToTool(page, "Split / Extract");
  await expect(page).toHaveURL(/\/split\/$/);
  await page.goBack();
  await addPdf(page);
  await page.goForward();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page).toHaveURL(/\/merge\/$/);
  await page.getByRole("button", { name: "Keep working" }).click();
  await page.goForward();
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(page).toHaveURL(/\/split\/$/);
});

test("manual hash changes cannot bypass confirmation or carry files to another tool", async ({
  page,
}) => {
  await page.goto("./#/merge");
  await addPdf(page);
  await page.evaluate(() => {
    location.hash = "#/images";
  });
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page).toHaveURL(/\/merge\/$/);
  await page.getByRole("button", { name: "Keep working" }).click();
  await expect(page.locator("[data-workspace-content]").getByRole("listitem")).toHaveCount(1);
  await page.goForward();
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(page).toHaveURL(/\/images\/$/);
});

test("processing locks tool navigation and history until confirmed cancellation", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Open Merge PDFs" }).click();
  await addPdf(page);
  await page.route("**/merge.worker.js", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: "self.onmessage = () => { while (true) {} };",
    }),
  );
  await page.getByRole("button", { name: "Merge PDFs", exact: true }).click();
  await openToolSidebar(page);
  await expect(page.getByRole("link", { name: "Home", exact: true })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await closeToolSidebar(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/merge\/$/);
  await expect(page.getByRole("alert")).toContainText("Navigation is locked");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Cancel merge" }).click();
  await expect(page.getByRole("status")).toContainText("Merge cancelled");
  await page.goBack();
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(page).toHaveURL(new URL("./", test.info().project.use.baseURL).href);
});

test("downloaded results still require confirmation before leaving, while refresh loses drafts", async ({
  page,
}) => {
  await page.goto("./#/merge");
  await addPdf(page);
  await page.getByRole("button", { name: "Merge PDFs", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your merged PDF is ready" })).toBeFocused();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF" }).click();
  await downloaded;
  await navigateToTool(page, "Home");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Keep working" }).click();
  await expect(page.getByRole("button", { name: "Download PDF" })).toBeVisible();
  page.on("dialog", (dialog) => void dialog.accept());
  await page.reload();
  await expect(page).toHaveURL(/\/merge\/$/);
  await expect(page.locator("[data-workspace-content]").getByRole("listitem")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Download PDF" })).toHaveCount(0);
});

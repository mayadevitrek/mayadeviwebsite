import { test, expect } from "@playwright/test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
});
test.afterEach(() => expect(errors).toEqual([]));
test("static paths, assets and noindex", async ({ request }) => {
  const urls = [
    ...readFileSync("dist/sitemap.xml", "utf8").matchAll(
      /<loc>[^<]+?mayadeviwebsite\/([^<]*)<\/loc>/g,
    ),
  ];
  expect(urls.length).toBeGreaterThanOrEqual(30);
  for (const [, path] of urls) {
    const res = await request.get("./" + path);
    expect(res.ok()).toBeTruthy();
    const html = await res.text();
    expect(html).toContain("noindex");
    expect(html).toContain("<h1");
    expect(html).not.toContain("Loading…");
    for (const [, relative] of html.matchAll(
      /(?:href|src|srcSet)="\/mayadeviwebsite\/([^"?#]*)/gi,
    )) {
      expect(
        existsSync(
          join("dist", relative, relative.endsWith("/") ? "index.html" : ""),
        ),
        path + ": " + relative,
      ).toBeTruthy();
    }
  }
});
test("home layout, navigation and motion controls", async ({ page }) => {
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("./");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.getByLabel("Next landscape").click();
    await expect(page.locator(".location")).toContainText("Annapurna");
    await page.getByLabel("Previous landscape").click();
    await page.getByLabel("Pause motion").click();
    await expect(page.locator(".hero")).toHaveClass(/still/);
    if (width < 1061) await page.getByLabel("Menu", { exact: true }).click();
    else await page.locator("nav").getByText("Treks", { exact: true }).click();
    await expect(
      page.getByRole("banner").getByText("Explore Treks"),
    ).toBeVisible();
    await page.keyboard.press("Escape");
  }
});
test("catalog, filters, comparison, saved treks and map", async ({ page }) => {
  await page.goto("treks/");
  await page.getByRole("textbox", { name: "Search treks" }).fill("gokyo");
  await expect(page.locator(".trek")).toHaveCount(1);
  await page.getByLabel("Save Gokyo Lakes").click();
  await page.getByText("Clear filters").click();
  await page.getByRole("combobox", { name: "Region" }).selectOption("Everest");
  await expect(page.locator(".trek")).toHaveCount(2);
  await page.getByLabel("List view").click();
  await page.getByLabel("Sort").selectOption("Lowest first");
  await expect(page.locator(".list h3").first()).toContainText("Gokyo");
  await page
    .getByRole("checkbox", { name: "Compare", exact: true })
    .first()
    .check();
  await page.getByLabel("Map view").click();
  await expect(page.locator(".atlas canvas")).toBeVisible();
  await page.locator(".atlas button.marker").last().click();
  await page.getByText("Compare (1/3)").click();
  await expect(page.locator("table")).toContainText("Gokyo Lakes");
  await page.getByLabel("Saved treks").click();
  await expect(page.locator(".trek")).toHaveCount(1);
});
test("3D playback and controls", async ({ page }) => {
  await page.goto("expedition/");
  await page.locator(".scene").scrollIntoViewIfNeeded();
  if (await page.evaluate(() => navigator.hardwareConcurrency < 4))
    await page.getByRole("button", { name: "3D terrain" }).click();
  await expect(page.locator(".scene canvas")).toBeVisible({ timeout: 15000 });
  await page.getByText("Play route").click();
  await expect(page.locator(".route h3")).toContainText("Day 2", {
    timeout: 8000,
  });
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByLabel("Zoom in", { exact: true }).click();
  await page.getByLabel("Zoom out", { exact: true }).click();
  await page.getByLabel("Reset view").click();
  await page.getByText("2D map").click();
  await expect(page.locator(".diagram")).toBeVisible();
});
test("unavailable WebGL, itinerary and packing", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: () => null,
    });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("treks/everest/");
  await page.reload();
  await page.getByLabel("Next day").click();
  await expect(page.locator(".route h3")).toContainText("Namche");
  await page.locator(".profile button").nth(7).click();
  await expect(page.locator(".route h3")).toContainText("Base Camp");
  await page.locator(".packing input").first().check();
  await page.reload();
  await expect(page.locator(".packing input").first()).toBeChecked();
  await expect(page.locator(".diagram")).toBeVisible();
});
test("finder, seasonal guide and planner export", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.goto("guide/");
  await page.getByRole("button", { name: "Aug" }).click();
  await expect(page.locator(".info .textlink")).toHaveText("Upper Mustang");
  await page.goto("finder/");
  await page.getByRole("button", { name: "Lakes", exact: true }).click();
  await page.getByText("Find My Trek").click();
  await expect(page.locator(".trek h3").first()).toHaveText("Gokyo Lakes");
  await page.goto("planner/?trek=gokyo");
  await expect(page.locator("select")).toHaveValue("Gokyo Lakes");
  const next = page.getByText("Continue");
  await next.click();
  await page.locator("input").fill("October");
  await next.click();
  await page.locator("input").fill("2");
  for (let i = 0; i < 4; i++) await next.click();
  await page.getByLabel("Full name").fill("Test User");
  await page.getByLabel("Email address").fill("test@example.org");
  await page.getByText("Copy inquiry").click();
  await expect(page.getByRole("status")).toContainText("Copied");
  const download = page.waitForEvent("download");
  await page.getByText("Download", { exact: true }).click();
  expect(readFileSync(await (await download).path(), "utf8")).toContain(
    "Travelers: 2",
  );
});

function checkDraft(href: string, values: string[]) {
  const dest = new URL(href);
  expect(dest.origin + dest.pathname).toBe("https://wa.me/9779849380594");
  expect([...dest.searchParams.keys()]).toEqual(["text"]);
  const body = dest.searchParams.get("text");
  for (const v of values) expect(body).toContain(v);
}

test("search panel, shareable filters, seasonal inquiries, gallery and print", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Up to 10 days" }).click();
  await expect(page.locator(".featured .trek")).toHaveCount(2);
  for (const [label, value] of [
    ["Destination", "Everest"],
    ["When", "Mar"],
    ["Duration", "12"],
    ["Difficulty", "Challenging"],
  ]) {
    await page.locator(".quick").getByLabel(label).selectOption(value);
  }
  await page.getByRole("button", { name: "Find Treks" }).click();
  await expect(page.locator(".trek")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".trek")).toHaveCount(1);
  checkDraft(
    (await page
      .getByRole("link", { name: "Send preferences on WhatsApp" })
      .getAttribute("href"))!,
    [
      "Region: Everest",
      "Travel month: Mar",
      "Days available: 12",
      "Difficulty: Challenging",
      "Everest Base Camp",
    ],
  );
  await page.locator(".trek h3 a").click();
  await page.locator(".monthGrid").getByText("Jun").click();
  checkDraft((await page.locator(".monthBox .chat").getAttribute("href"))!, [
    "Everest Base Camp",
    "Jun",
  ]);
  await page.getByText("View full itinerary").click();
  await expect(page.locator("#all-days li")).toHaveCount(12);
  await page.getByText("Hide full itinerary").click();
  await page.locator(".gallery button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog")).toContainText("2 / 6");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("#all-days")).toBeVisible();
  await expect(page.locator(".stickybar")).not.toBeVisible();
});

test("trek finder opens a WhatsApp draft with every preference, even with no match", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.open = (url) => {
      document.title = String(url);
      return null;
    };
  });
  await page.goto("finder/");
  for (const [label, value] of [
    ["Days available", "9"],
    ["Altitude limit", "4000"],
    ["Budget per person", "2400"],
  ])
    await page.getByLabel(label).fill(value);
  for (const [label, value] of [
    ["Travel month", "Aug"],
    ["Difficulty", "Moderate"],
    ["Experience", "First trek"],
  ])
    await page.getByLabel(label).selectOption(value);
  await page.getByRole("button", { name: "Villages", exact: true }).click();
  await page.getByRole("button", { name: "Ask on WhatsApp" }).click();
  checkDraft(await page.title(), [
    "Days available: 9",
    "Experience: First trek",
    "Difficulty: Moderate",
    "Preferred scenery: Villages",
    "Travel month: Aug",
    "Altitude limit (m): 4000",
    "Budget per person (USD): 2400",
    "No exact match",
  ]);
  await page.getByLabel("Travel month").selectOption("Oct");
  await page.getByRole("button", { name: "Ask on WhatsApp" }).click();
  checkDraft(await page.title(), [
    "Travel month: Oct",
    "Matching treks: Langtang Valley",
  ]);
});

test("planner WhatsApp draft includes every step and preserves special characters", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.open = (url) => {
      document.title = String(url);
      return null;
    };
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("planner/?trek=mustang");
  await expect(page.locator("select")).toHaveValue("Upper Mustang");
  const next = page.getByText("Continue", { exact: true });
  await next.click();
  await page.locator("input").fill("July & August");
  await next.click();
  await page.locator("input").fill("4");
  await next.click();
  await page.locator("select").selectOption("Multi-day treks");
  await next.click();
  await page
    .getByLabel("Accommodation")
    .selectOption("Comfort lodge where available");
  await page.getByLabel("Travel style").selectOption("Family journey");
  await next.click();
  await page.locator("input").fill("$950–1,200");
  await page.locator("textarea").fill("Vegetarian & 1 child\nRoom #2? नेपाली");
  await next.click();
  await page.getByLabel("Full name").fill("Travel Test");
  await page.getByLabel("Email address").fill("test+trip@example.org");
  const summary = await page.locator(".plan pre").innerText();
  await page.getByRole("button", { name: "Continue to WhatsApp" }).click();
  checkDraft(await page.title(), [
    "Upper Mustang",
    "July & August",
    "Travelers: 4",
    "Multi-day treks",
    "Comfort lodge where available",
    "Family journey",
    "$950–1,200",
    "Vegetarian & 1 child\nRoom #2? नेपाली",
    "Travel Test",
    "test+trip@example.org",
    summary,
  ]);
});

test("illustrated walks respect motion preferences and follow the selected landscape", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.getByLabel("Next landscape").click();
  await page.getByRole("button", { name: "Walk the trail" }).click();
  const walk = page.getByRole("dialog");
  await expect(walk).toHaveAccessibleName(/Annapurna Base Camp/);
  await expect(walk.getByLabel("Play story")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(walk).toContainText("Steps through the forest");
  await walk.getByLabel("Sound").click();
  await expect(walk.getByLabel("Sound")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await walk.getByLabel("Pause story").click();
  await walk.getByLabel("Day 8").click();
  await expect(walk.getByText("Plan this trek")).toHaveAttribute(
    "href",
    /planner\/\?trek=annapurna/,
  );
  await walk.getByLabel("Restart journey").click();
  await expect(walk).toContainText("The foothills");
  await page.keyboard.press("Escape");
  await expect(walk).not.toBeVisible();
  await expect(page.locator(".location")).toContainText("Annapurna");
  await page.getByRole("button", { name: /12:00/ }).click();
  await expect(page.locator(".moment h3")).toHaveText("Time for dal bhat");
});
test("a shared comparison keeps the visitor’s own choices separate", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("compare/");
  await page.getByLabel("Langtang Valley").check();
  await page.goto("compare/?trips=everest,gokyo,mustang");
  await expect(page.locator(".sharedMonths")).toContainText("Apr · May · Oct");
  await expect(page.locator(".silhouette")).toHaveCount(3);
  await expect(page.getByLabel("Langtang Valley")).toBeDisabled();
  await page.getByLabel("Upper Mustang").uncheck();
  await page.getByText("Copy comparison link").click();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(url).search).toBe("?trips=everest,gokyo");
  checkDraft(
    (await page.getByText("Ask about these treks").getAttribute("href"))!,
    ["Everest Base Camp, Gokyo Lakes"],
  );
  await page.goto(url);
  await expect(page.locator(".silhouette")).toHaveCount(2);
  await page.getByText("Back to my shortlist").click();
  await expect(page.getByLabel("Langtang Valley")).toBeChecked();
  await expect(page.locator(".silhouette")).toHaveCount(1);
});
test("route selection links to the matching story and WhatsApp day inquiry", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("expedition/?trek=manaslu");
  await expect(page.locator(".days button")).toHaveCount(14);
  await page.locator(".profile button").nth(10).click();
  await expect(page.locator(".dayOverview h3")).toContainText("Larkya La");
  await expect(page.locator(".dot").nth(10)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".profileLabel")).toContainText("Day 11");
  checkDraft(
    (await page
      .getByText("Ask about this day on WhatsApp")
      .getAttribute("href"))!,
    ["Manaslu Circuit", "day 11", "Larkya La"],
  );
  await page.getByText("Watch from day 11").click();
  await expect(page.getByRole("dialog")).toContainText("Across Larkya La");
  await page.keyboard.press("Escape");
  await page.getByLabel("Select a journey").selectOption("gokyo");
  await expect(page.locator(".days button")).toHaveCount(13);
  await expect(page.locator(".route h3")).toContainText("Day 1 · Phakding");
});
test("saved planner answers survive edits to earlier steps", async ({
  page,
}) => {
  await page.goto("planner/?trek=everest&month=Mar");
  const next = page.getByText("Continue", { exact: true });
  await next.click();
  await expect(page.locator("input")).toHaveValue("Mar");
  await page.getByRole("button", { name: "Apr", exact: true }).click();
  await next.click();
  await page.getByLabel("Add traveler").click();
  await next.click();
  await page.getByLabel(/Edit Dates/).click();
  await expect(page.locator("input")).toHaveValue("Apr");
  await next.click();
  await expect(page.locator("input")).toHaveValue("2");
});
test("contact lets a visitor ask about a particular trek and topic", async ({
  page,
}) => {
  await page.goto("contact/");
  await page.getByRole("button", { name: "Permits" }).click();
  await page
    .getByRole("combobox", { name: "Trek" })
    .selectOption("Upper Mustang");
  await page
    .getByLabel("Your question")
    .fill("Is the permit included? 3 adults & 1 child.");
  checkDraft(
    (await page.getByText("Open WhatsApp draft").getAttribute("href"))!,
    [
      "current permit requirements",
      "Upper Mustang",
      "Is the permit included? 3 adults & 1 child.",
    ],
  );
});

test("mobile side-by-side comparisons stay aligned with their labels", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("compare/?trips=everest,annapurna,langtang");
  await expect(page.locator("thead th")).toHaveCount(4);
  const boxes = await page
    .locator("tbody tr")
    .first()
    .locator("td")
    .evaluateAll((elements) =>
      elements.map((el) => el.getBoundingClientRect()),
    );
  expect(boxes[0].top).toBe(boxes[2].top);
  expect(boxes[0].left).toBeLessThan(boxes[1].left);
  expect(boxes[2].right).toBeLessThan(390);
});

test("expanded trek filters retain each answer and preserve shareable URLs", async ({
  page,
}) => {
  await page.goto("treks/");
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByLabel("Days available").fill("10");
  await page.getByLabel("Difficulty").selectOption("Moderate");
  await page.getByLabel("Travel month").selectOption("Apr");
  await page.getByLabel("Altitude limit").fill("4400");
  await page.getByLabel("Budget per person").fill("2500");
  await page
    .getByRole("combobox", { name: "Trek type" })
    .selectOption({ index: 1 });
  await page.reload();
  await expect(page.locator(".filterTag")).toHaveCount(6);
  checkDraft(
    (await page
      .getByText("Send preferences on WhatsApp")
      .getAttribute("href"))!,
    [
      "Days available: 10",
      "Difficulty: Moderate",
      "Travel month: Apr",
      "Altitude limit (m): 4400",
      "Budget per person (USD): 2500",
      "Trek type: Base camp",
    ],
  );
  await page.locator(".filterTag").last().click();
  await expect(page.locator(".trek h3")).toHaveText("Langtang Valley");
});

test("Signature treks use the requested order and retain it after filtering", async ({
  page,
}) => {
  await page.goto("./");
  const cards = page.locator(".featured .trek h3 a");
  const names = ["Annapurna Base Camp", "Everest Base Camp", "Gokyo Lakes"];
  await expect(cards).toHaveText(names);
  for (const [i, id] of ["annapurna", "everest", "gokyo"].entries()) {
    await expect(cards.nth(i)).toHaveAttribute(
      "href",
      "/mayadeviwebsite/treks/" + id + "/",
    );
  }
  await page.getByRole("button", { name: "Up to 10 days" }).click();
  await expect(cards).toHaveCount(2);
  await page.getByRole("button", { name: "Signature treks" }).click();
  await expect(cards).toHaveText(names);
});

test("clouds move independently and respect pause, visibility and reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const clouds = page.locator(".clouds");
  const status = () =>
    clouds.evaluate((el) =>
      el.getAnimations({ subtree: true }).map((a) => a.playState),
    );
  const offset = () =>
    clouds
      .locator(".sunCloud")
      .evaluate((el) => getComputedStyle(el, "::before").transform);
  await expect.poll(status).toEqual(Array(4).fill("paused"));
  await expect(clouds).toHaveCSS("mask-image", /dawn-ridge-portrait.svg/);
  await page.getByLabel("Enable motion").click();
  await expect.poll(status).toEqual(Array(4).fill("running"));
  const start = await offset();
  await expect.poll(offset).not.toBe(start);
  const periods = await clouds.evaluate(
    (el) =>
      new Set(
        el
          .getAnimations({ subtree: true })
          .map((a) => a.effect?.getTiming().duration),
      ).size,
  );
  expect(periods).toBe(4);
  await page.getByLabel("Pause motion").click();
  await expect.poll(status).toEqual(Array(4).fill("paused"));
  const paused = await offset();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(clouds).toHaveCSS("mask-image", /dawn-ridge.svg/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(offset).toBe(paused);
  await page.getByLabel("Enable motion").click();
  await page
    .locator("#featured")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect.poll(status).toEqual(Array(4).fill("paused"));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(status).toEqual(Array(4).fill("running"));
});

test("all languages preserve the contact form and the WhatsApp draft", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("contact/");
  const select = page.locator(".questions select");
  const inquiry = page.locator(".questions textarea");
  const message = "你好, 上山日期? 2 adultes & 1 enfant.";
  await select.selectOption("Upper Mustang");
  await inquiry.fill(message);
  const heading = page.locator("h1");
  const original = await heading.innerText();
  for (const code of ["fr", "zh", "th", "es", "ja", "ko", "de"]) {
    await page.locator(".languageToggle").click();
    await page.locator("#languages [lang=" + code + "]").click();
    await expect(page.locator("html")).toHaveAttribute("lang", code);
    await expect(heading).not.toHaveText(original);
    await expect(select).toHaveValue("Upper Mustang");
    await expect(inquiry).toHaveValue(message);
    checkDraft((await page.locator(".questions a").getAttribute("href"))!, [
      "Upper Mustang",
      message,
    ]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
  }
  await page.goto("treks/everest/");
  await expect(page.locator("h1")).toContainText("Everest-Basislager");
  await page.locator(".languageToggle").click();
  await page.locator("#languages [lang=en]").click();
  await expect(page.locator("h1")).toHaveText("Everest Base Camp Trek");
});

test("the relief map follows the trek, supports zoom and expands without WebGL", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("explorer/");
  await page.locator(".ranges").getByText("Gokyo Lakes").click();
  const scene = page.locator(".scene");
  await expect(scene.locator(".reliefTexture")).toHaveAttribute(
    "src",
    /everest.webp/,
  );
  await page.locator(".exploreStory").getByLabel("Next day").click();
  await expect(scene.locator(".mapCaption")).toContainText("Namche Bazaar");
  await scene.getByLabel("Full screen").click();
  await expect(scene).toHaveClass(/expanded/);
  await page.keyboard.press("Escape");
  await expect(scene).not.toHaveClass(/expanded/);
  await page.locator(".ranges").getByText("Upper Mustang").click();
  await expect(scene.locator(".reliefTexture")).toHaveAttribute(
    "src",
    /mustang.webp/,
  );
  const width = () =>
    scene.locator(".reliefTexture").evaluate((el) => el.clientWidth);
  const before = await width();
  await scene.getByLabel("Zoom in").click();
  expect(await width()).toBeGreaterThan(before);
});

test("Base Camp shows trip details, then the scrollable story and gallery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("treks/annapurna/");
  await expect(page.locator("h1")).toHaveText("Annapurna Base Camp Trek");
  await expect(page.locator("#overview")).toBeInViewport();
  const sections = page.locator("#overview, #route, #trail, #gallery");
  expect(await sections.evaluateAll((nodes) => nodes.map((n) => n.id))).toEqual(
    ["overview", "route", "trail", "gallery"],
  );
  const story = page.locator("#trail");
  await expect(story).not.toBeInViewport();
  await page.locator(".tripLinks").getByText("Trail story").click();
  await expect(story).toHaveAttribute("data-active", "true");
  await expect(page.locator(".tripLinks")).toBeHidden();
  await expect(page.locator(".stickybar")).toBeHidden();
  const title = story.locator("h2");
  const current = story.locator(".trailKicker");
  await expect(title).toHaveText("Ghandruk");
  await expect(current).toContainText("Morning");
  await expect(story.locator(".trailWalker canvas")).toBeVisible({
    timeout: 15000,
  });
  await page.mouse.wheel(0, 305);
  await expect(current).toContainText("Lunch");
  await expect
    .poll(() =>
      story
        .locator(".trailWalker")
        .evaluate((el) => parseFloat((el as HTMLElement).style.left)),
    )
    .toBeGreaterThan(29);
  await page.keyboard.press("ArrowLeft");
  await expect(current).toContainText("Morning");
  await story.getByRole("button", { name: "Night" }).click();
  await story.getByLabel("Next scene").click();
  await expect(current).toContainText("Day 02");
  await story.getByLabel("Jump to day").selectOption("6");
  await expect(title).toHaveText("Annapurna Base Camp");
  await expect(story.locator(".trailPhoto").last()).toHaveAttribute(
    "src",
    /\/82\.webp/,
  );
  await story.getByRole("button", { name: "Photo credits" }).click();
  const dialog = page.getByRole("dialog", { name: "Photo credits" });
  await expect(dialog).toContainText("Gaurav Bhandari");
  await page.keyboard.press("Escape");
  await story.getByLabel("Jump to day").selectOption("9");
  await story.getByRole("button", { name: "Night" }).click();
  await expect(title).toHaveText("Pokhara");
  await story.locator(".trailControls").getByLabel("Gallery").click();
  await expect(page.locator("#gallery")).toBeInViewport();
  await expect(page.locator(".tripLinks")).toBeVisible();
  await page.locator(".tripLinks").getByText("Overview").click();
  await expect(page.locator("#overview")).toBeInViewport();
  await expect(page.locator(".stickybar")).toBeVisible();
  await page.locator("#overview").getByText("Walk the trail").click();
  await expect(current).toContainText("Day 01");
  await expect(story.locator(".trailPhoto").last()).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});
test("the Annapurna walk works without WebGL, and other treks keep their original pages", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...args: unknown[]) {
        return type === "webgl2"
          ? null
          : Reflect.apply(original, this, [type, ...args]);
      },
    });
  });
  await page.goto("treks/annapurna/");
  await page.locator("#overview").getByText("Walk the trail").click();
  await expect(page.locator("#trail")).toHaveAttribute("data-active", "true");
  await expect(page.locator(".trailWalker img")).toBeVisible();
  await page.locator(".trailPart").last().click();
  await expect(page.locator(".trailKicker")).toContainText("Night");
  await page.locator(".sanctuaryTitle").getByText("Trip details").click();
  await expect(page.locator("#overview")).toBeInViewport();
  await expect(page.locator("#gallery figure")).toHaveCount(10);
  await page.locator(".stageFrame .storyLaunch").click();
  await expect(page.locator(".trailKicker")).toContainText("Morning");
  await expect(page.locator("#trail")).toHaveAttribute("data-active", "true");
  await page.locator(".sanctuaryTitle").getByText("Gallery").click();
  await expect(page.locator("#gallery")).toBeInViewport();
  await page.goto("treks/everest/");
  await expect(page.locator("#trail")).toHaveCount(0);
  await expect(page.locator("h1")).toHaveText("Everest Base Camp Trek");
});

test("the company sections follow the original homepage and translate with it", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const why = page.locator("#why-us");
  const about = page.locator("#about-us");
  await expect(
    page.locator("main > .ending + #why-us + #about-us:last-child"),
  ).toHaveCount(1);
  await expect(why.locator("h2")).toHaveText("Why us?");
  await expect(about.locator("h2")).toHaveText("About Us");
  checkDraft(
    (await why
      .getByRole("link", { name: "Ask on WhatsApp" })
      .getAttribute("href"))!,
    ["route and season"],
  );
  await expect(
    why.getByRole("link", { name: "Find Your Perfect Trek" }),
  ).toHaveAttribute("href", /\/finder\/$/);
  await expect(
    why.getByRole("link", { name: "Safety & Preparation" }),
  ).toHaveAttribute("href", /\/safety\/$/);
  const content = page.locator(
    "#why-us :is(h2, h3, p, a), #about-us :is(h2, p, .btn)",
  );
  const english = await content.allTextContents();
  for (const code of ["fr", "zh", "th", "es", "ja", "ko", "de"]) {
    const dictionary = JSON.parse(
      readFileSync("src/locales/" + code + ".json", "utf8"),
    );
    await page.locator(".languageToggle").click();
    await page.locator("#languages [lang=" + code + "]").click();
    await expect(content).toHaveText(
      english.map((key) => dictionary[key.trim()]),
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
  }
  await about.locator(".btn").click();
  await expect(page).toHaveURL(/\/about\/$/);
});

for (const width of [390, 1440]) {
  test(`images follow scrolling and slide selection at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const requests: string[] = [];
    page.on("request", (req) => requests.push(new URL(req.url()).pathname));
    const requested = (suffix: string) =>
      requests.some((path) => path.endsWith(suffix));
    await page.goto("./", { waitUntil: "networkidle" });
    expect(
      requested(width === 390 ? "/mobile/dawn-portrait.avif" : "/dawn.avif"),
    ).toBe(true);
    expect(requested("/annapurna-wide.avif")).toBe(false);
    expect(requested("/annapurna.avif")).toBe(false);
    expect(requests.some((path) => path.includes("/terrain/"))).toBe(false);
    await page.getByLabel("Next landscape").click();
    await expect.poll(() => requested("/annapurna-wide.avif")).toBe(true);
    expect(requested("/gokyo-wide.avif")).toBe(false);
    await page.getByLabel("Previous landscape").click();
    await page.locator(".hero .storyLaunch").click();
    await expect.poll(() => requested("/stories/bridge.webp")).toBe(true);
    expect(requested("/stories/namche.webp")).toBe(false);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => requested("/stories/namche.webp")).toBe(true);
    await page.keyboard.press("Escape");
    await page.locator("#featured .cover").first().scrollIntoViewIfNeeded();
    await expect.poll(() => requested("/annapurna.avif")).toBe(true);
    expect(requests.some((path) => path.includes("/terrain/"))).toBe(false);
  });
}

test("Annapurna loads only selected trail scenes and visible gallery photos", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const files = new Set<string>();
  page.on("request", (req) => {
    const path = new URL(req.url()).pathname;
    if (path.includes("/sanctuary/")) files.add(path.split("/sanctuary/")[1]);
  });
  await page.goto("treks/annapurna/", { waitUntil: "networkidle" });
  expect(files.size).toBe(0);
  await page.locator("#overview").getByText("Walk the trail").click();
  await expect(page.locator(".trailPhoto").last()).toHaveAttribute(
    "src",
    /compact\/215\.webp/,
  );
  expect(files.has("compact/289.webp")).toBe(false);
  await page.locator("#trail").getByLabel("Next scene").click();
  await expect(page.locator(".trailPhoto").last()).toHaveAttribute(
    "src",
    /compact\/289\.webp/,
  );
  expect(files.has("compact/24.webp")).toBe(false);
  await page.locator(".sanctuaryTitle").getByText("Gallery").click();
  const gallery = page.locator("#gallery .gallery");
  await expect(gallery.locator("img").first()).toBeVisible();
  expect(files.has("compact/143.webp")).toBe(false);
  await gallery.locator("figure").last().scrollIntoViewIfNeeded();
  await expect.poll(() => files.has("compact/143.webp")).toBe(true);
  expect(files.has("143.webp")).toBe(false);
  await gallery.locator("figure button").last().click();
  await expect.poll(() => files.has("143.webp")).toBe(true);
});

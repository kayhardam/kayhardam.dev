import { boardFrom } from "../src/data/boards";
import { coachboard, email, mailto } from "../src/data/links";
import { tactics } from "../src/data/opening";
import { en } from "../src/i18n/en";
import { nl } from "../src/i18n/nl";
import { expect, test } from "./helpers";

// The Werkbank (Kay, 4 December 2026), in each language: its texts and links, no script, the
// palette Inkt with Coachboard's court in Coachboard's colours of today, nothing sticking out from
// 320 to 1440 px, a statement with fixed lines whichever font has loaded, and nothing above the
// work that moves when the fonts come. Runs only while src/pages/index.astro shows Werkbank.astro
// (playwright.config.ts); the other pages' specs don't run then.

const pages = [
  { path: "/", t: nl, locale: "nl" as const, labels: ["LH", "LO", "MO", "RO", "RH", "CL", "K"] },
  { path: "/en/", t: en, locale: "en" as const, labels: ["LW", "LB", "CB", "RB", "RW", "P", "GK"] },
];

/** A computed colour as [r, g, b], 0 to 255: a browser writes a mixed colour as color(srgb …). */
function rgb(value: string): number[] {
  const srgb = value.match(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
  if (srgb) return srgb.slice(1, 4).map((c) => Math.round(Number(c) * 255));
  const plain = value.match(/^rgba?\((\d+), (\d+), (\d+)/);
  if (plain) return plain.slice(1, 4).map(Number);
  throw new Error(`Not a colour: ${value}`);
}

for (const { path, t, locale, labels } of pages) {
  test(`${path}: every text is on the page, and nothing of the other pages`, async ({ page }) => {
    const board = await boardFrom(tactics[locale]);
    const [project] = t.work.items;
    await page.goto(path);
    const sentences = t.holding.statement.map((halves) => halves.join(" "));
    const caption = `${board.title} · ${t.board.counter.replace("{n}", "1").replace("{count}", String(board.frames.length))}`;
    for (const value of [t.name, t.werkbank.place, ...sentences, t.work.heading, caption, project!.name, project!.status, t.holding.product, project!.tech, t.holding.button, email]) {
      await expect(page.getByText(value, { exact: true }).first()).toBeVisible();
    }
    // The name is the page's heading, for screen readers; then the work, and each project.
    await expect(page.locator("h1, h2, h3, h4, h5, h6")).toHaveText([t.name, t.work.heading, project!.name]);
    await expect(page.locator("article")).toHaveCount(1);
    for (const value of [t.talk, t.hero.button, t.lens.heading, t.close.heading, t.opening.button]) {
      await expect(page.getByText(value, { exact: true })).toHaveCount(0);
    }
  });

  test(`${path}: every link has its name and address`, async ({ page }) => {
    await page.goto(path);
    const home = locale === "nl" ? "/" : "/en/";
    const links = [
      [t.name, home],
      ["NL", "/"],
      ["EN", "/en/"],
      [t.holding.button, coachboard[locale]],
      [email, mailto],
    ];
    await expect(page.getByRole("link")).toHaveCount(links.length);
    for (const [name, href] of links) {
      await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute("href", href!);
    }
    await expect(page.locator("a[rel]")).toHaveCount(0);
  });

  // No JavaScript at all: the JSON-LD is a data block, not a script a browser runs.
  test(`${path}: no script and no island`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('script:not([type="application/ld+json"])')).toHaveCount(0);
    await expect(page.locator("astro-island")).toHaveCount(0);
  });

  // The palette Inkt (Kay, 4 December 2026) with Coachboard's red: the ground white, the work
  // lichtgrijs, the statement dark ink blue, the foot dark ink blue with the address in white.
  test(`${path}: the page is in Inkt`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-palette", "inkt");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#ffffff");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(page.locator(".statement")).toHaveCSS("color", "rgb(30, 34, 53)");
    await expect(page.locator(".live")).toHaveCSS("background-color", "rgb(200, 16, 46)");
    await expect(page.locator(".work")).toHaveCSS("background-color", "rgb(244, 244, 246)");
    await expect(page.locator(".card")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(page.locator(".status")).toHaveCSS("background-color", "rgb(0, 35, 149)");
    await expect(page.locator(".close")).toHaveCSS("background-color", "rgb(30, 34, 53)");
    await expect(page.locator(".email")).toHaveCSS("color", "rgb(255, 255, 255)");
  });

  // The court: Coachboard's own drawing of the attack's first step (Court.svelte), with its three
  // arrows, the labels of the link's language, and Coachboard's colours of today (court-inkt.css).
  test(`${path}: the court is the attack's first step, in Coachboard's colours`, async ({ page }) => {
    const board = await boardFrom(tactics[locale]);
    await page.goto(path);
    const court = page.locator(".court svg");
    await expect(court).toHaveAttribute("role", "img");
    await expect(court).toHaveAttribute("aria-label", `${t.board.court}: ${board.title}`);
    await expect(court.locator('[data-kind="player"] text')).toHaveText(labels);
    await expect(court.locator('[data-kind="arrow"]')).toHaveCount(3);
    const fill = async (selector: string) => rgb(await court.locator(selector).first().evaluate((el) => getComputedStyle(el).fill));
    expect(await fill('rect[fill="#f1f5f9"]')).toEqual([244, 244, 246]); // the court, #f4f4f6
    expect(await fill('path[fill="#dbe4ee"]')).toEqual([225, 227, 232]); // the goal area, #e1e3e8
    expect(await fill('circle[fill="#15803d"]')).toEqual([0, 35, 149]); // the attack, #002395
    expect(await fill('circle[fill="#0f172a"]')).toEqual([200, 16, 46]); // the defence, #c8102e
    expect(await fill('marker path[fill="#0f172a"]')).toEqual([30, 34, 53]); // the arrows' heads, #1e2235
    const stroke = await court.locator('path[stroke="#0f172a"]').first().evaluate((el) => getComputedStyle(el).stroke);
    expect(rgb(stroke)).toEqual([30, 34, 53]); // the arrows, #1e2235
    const line = await court.locator('[stroke="#64748b"]').first().evaluate((el) => getComputedStyle(el).stroke);
    expect(rgb(line)).toEqual([92, 97, 112]); // the lines, #5c6170
  });

  // The red dot pulses, unless the reader wants less motion.
  for (const reduced of [false, true]) {
    test(`${path}: the dot ${reduced ? "stands still with less motion" : "pulses"}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
      await page.goto(path);
      await expect(page.locator(".live")).toHaveCSS("animation-name", reduced ? "none" : /pulse/);
    });
  }
}

/** The statement's height in lines: each line is the font's size times 1.02. */
const linesOf = (page: import("@playwright/test").Page) =>
  page.locator(".statement").evaluate((p) => p.getBoundingClientRect().height / (parseFloat(getComputedStyle(p).fontSize) * 1.02));

// From 320 to 1440 px: nothing sticks out, the statement has four lines below 860 px and two from
// it, the address is on one line, and the header has the name and the language switch in one row.
const widths = [320, 340, 360, 375, 390, 393, 412, 430, 480, 560, 700, 859, 860, 1024, 1280, 1440];

for (const path of ["/", "/en/"]) {
  for (const width of widths) {
    test(`${path} at ${width} px: nothing sticks out, the statement in ${width < 860 ? 4 : 2} lines, the address on one line`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const outside = await page.evaluate(() =>
        [...document.body.querySelectorAll("*")]
          .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 0.5)
          .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute("class")}`),
      );
      expect(outside).toEqual([]);
      expect(await linesOf(page)).toBeCloseTo(width < 860 ? 4 : 2, 1);

      // One line: every piece of the address has the same top.
      const tops = await page.locator(".email").evaluate((a) => {
        const range = document.createRange();
        range.selectNodeContents(a);
        return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
      });
      expect(tops).toBe(1);

      // The header: the name and the switch in one row, the name not cut off.
      const header = await page.evaluate(() => {
        const middle = (el: Element) => {
          const r = el.getBoundingClientRect();
          return r.top + r.height / 2;
        };
        const name = document.querySelector(".top .name")!;
        const languages = document.querySelector(".top .languages")!;
        return { sameRow: Math.abs(middle(name) - middle(languages)) < 1, cut: name.scrollWidth > name.clientWidth };
      });
      expect(header).toEqual({ sameRow: true, cut: false });
    });
  }

  // Before the fonts load, a scaled system font stands in: the page doesn't scroll, and the
  // statement has as many lines as with Barlow. The stand-in is a font the device has, found by
  // its name (local()): Chromium finds Liberation Sans Bold in CI, Safari finds Helvetica or Arial
  // on Apple's devices, but WebKit on Linux doesn't find it by name. Without a stand-in the lines
  // may wrap in the device's own font; the page still doesn't scroll.
  for (const width of [320, 375, 1280]) {
    test(`${path} at ${width} px without the fonts: no horizontal scroll, the statement in ${width < 860 ? 4 : 2} lines with the stand-in`, async ({ page, browserName }) => {
      await page.route("**/*.{woff,woff2}", (route) => route.abort());
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      expect(await page.evaluate(() => [...document.fonts].some((f) => f.status === "loaded" && f.family === "Barlow"))).toBe(false);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const standIn = await page.evaluate(() => [...document.fonts].find((f) => f.family.replaceAll('"', "") === "Barlow stand-in")?.status);
      if (browserName === "chromium") expect(standIn).toBe("loaded");
      if (standIn === "loaded") expect(await linesOf(page)).toBeCloseTo(width < 860 ? 4 : 2, 1);
    });
  }
}

// WCAG 1.4.12 Text Spacing: with a reader's own spacing (line height 1.5, letters 0.12em, words
// 0.16em, 2em after a paragraph) the statement's lines wrap instead of being cut off, the
// project's name keeps its whole width, and nothing sticks out of the page.
test.describe("with a reader's own text spacing", () => {
  // A reader's style sheet or bookmarklet is not bound by the page's CSP.
  test.use({ bypassCSP: true });

  const SPACING =
    "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }";

  for (const path of ["/", "/en/"]) {
    for (const width of [320, 393, 560, 860, 1280, 1440]) {
      test(`${path} at ${width} px: the statement and the project's name are whole`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        await page.addStyleTag({ content: SPACING });
        const whole = await page.locator(".statement, .card h3, .status").evaluateAll((all) =>
          all.map((el) => {
            const box = el.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(el);
            const text = range.getBoundingClientRect();
            return { el: el.className || el.tagName, fits: el.scrollWidth <= el.clientWidth && text.right <= box.right + 0.5 && text.left >= box.left - 0.5 };
          }),
        );
        expect(whole.filter((w) => !w.fits)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      });
    }
  }
});

// Layout shifts while loading, with the fonts arriving late, as e2e/holding.spec.ts checks. Only
// Chromium: WebKit has no Layout Instability API. Nothing in the header, the statement, the work's
// heading, the court, its caption or the project's name may shift at all: the statement has fixed
// lines, each one text with nothing after it, and the stand-ins have Barlow's widths at most and
// its ascent and descent. Kay's sentence in the card is running text: it may wrap differently
// until its font has loaded, and move what is under it.
type Shift = { html: string; dx: number; dy: number };
for (const path of ["/", "/en/"]) {
  for (const width of [393, 1280]) {
    test(`${path} at ${width} px: no layout shift above Kay's sentence in the card`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "WebKit has no Layout Instability API");
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(() => {
        const shifts: Shift[] = [];
        (window as unknown as { shifts: Shift[] }).shifts = shifts;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as { sources: { node?: Node; previousRect: DOMRectReadOnly; currentRect: DOMRectReadOnly }[] }[]) {
            for (const { node, previousRect, currentRect } of entry.sources) {
              const el = node instanceof Element ? node : node?.parentElement;
              if (!el?.closest(".top, .intro, .work h2, .court, figcaption, .title, .close")) continue;
              shifts.push({ html: el.outerHTML.slice(0, 80), dx: currentRect.x - previousRect.x, dy: currentRect.y - previousRect.y });
            }
          }
        }).observe({ type: "layout-shift", buffered: true });
      });
      await page.route("**/*.woff2", async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        await route.continue();
      });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      const shifts = await page.evaluate(() => (window as unknown as { shifts: Shift[] }).shifts);
      expect(shifts.map((s) => `${s.html} (${s.dx}, ${s.dy})`)).toEqual([]);
    });
  }
}

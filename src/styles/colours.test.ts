import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// The palettes Oranje (Kay, 25 November 2026), Inkt (Kay, 4 December 2026) and Hars (Kay,
// 15 November 2026): their colours as custom properties in tokens.css, and nowhere a loose hex
// value, as "#…" or as a number "0x…". Allowed, each for its reason:
// - tokens.css: where the colours are defined (tokens.test.ts checks them);
// - Court.svelte: Coachboard's copy, unchanged (src/lib/coachboard.test.ts);
// - src/lib/opening/colours.ts: the 3D scene's colours, as numbers for three.js, which can't
//   read a custom property (its own colours.test.ts holds the ones it shares with the tokens
//   and with Court.svelte);
// - board.css: Court.svelte's colours as selectors, [fill="#…"], which give each its Hars
//   token; never as a value;
// - court-inkt.css: the same, giving each Coachboard's colour of today as a token of Inkt
//   (the Werkbank's card);
// - BaseLayout.astro: theme-color, as a <meta> can't read a custom property; it must be the
//   ground of the site's palette, krijt, wit or espresso.
// Two more things are skipped: a comment line, which paints nothing, and public/, where the
// favicons are images, in the royal blue of Inkt.

const root = new URL("../../", import.meta.url).pathname;
const hex = /#[0-9a-f]{3,8}\b|\b0x[0-9a-f]{6}\b/gi;
/** BaseLayout.astro's one line with hex values: each palette's ground. */
const themeColor = 'const themeColor = { oranje: "#f8fafc", inkt: "#ffffff", hars: "#16110d" }[palette];';
const sceneColours = "src/lib/opening/colours.ts";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
}

const files = [
  ...walk(join(root, "src")).filter((f) => /\.(astro|css|svelte|ts)$/.test(f) && !/\.test\.ts$/.test(f)),
  ...readdirSync(join(root, "public")).filter((f) => f.endsWith(".svg")).map((f) => join(root, "public", f)),
].map((f) => relative(root, f));

/** Every hex value in `file` that its reason doesn't allow, as "file:line: line". */
function loose(file: string): string[] {
  const lines = readFileSync(join(root, file), "utf8").split("\n");
  return lines.flatMap((line, i) => {
    const found = line.match(hex);
    if (!found) return [];
    if (file === "src/components/board/Court.svelte") return [];
    if (file === sceneColours) return [];
    // The favicons are images, made by scripts/favicons.mjs; the colours of the logo, not of the page.
    if (file.startsWith("public/")) return [];
    if (file === "src/styles/tokens.css" && /^\s*--[\w-]+:\s*#[0-9a-f]{6};/i.test(line)) return [];
    if (file === "src/components/board/board.css" && /^\.board .*\[(fill|stroke)="#[0-9a-f]{6}"\].*[{,]$/i.test(line.trim())) return [];
    if (file === "src/components/board/court-inkt.css" && /^\.court-inkt (\w+)?\[(fill|stroke)="#[0-9a-f]{6}"\] [{,]$/i.test(line.trim())) return [];
    if (file === "src/layouts/BaseLayout.astro" && line.includes(themeColor)) return [];
    // Comments that name a colour don't paint anything.
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return [];
    return [`${file}:${i + 1}: ${line.trim()}`];
  });
}

describe("colours", () => {
  it("has no loose hex value: only the tokens of the three palettes", () => {
    expect(files.flatMap(loose)).toEqual([]);
  });

  it("has the ground of the site's palette as theme-color: krijt in Oranje, wit in Inkt, espresso in Hars", () => {
    const tokens = readFileSync(join(root, "src/styles/tokens.css"), "utf8");
    expect(tokens).toMatch(/--krijt: #f8fafc;/);
    expect(tokens).toMatch(/--wit: #ffffff;/);
    expect(tokens).toMatch(/--espresso: #16110d;/);
    expect(tokens).toMatch(/:root \{\n  --ground: var\(--wit\);/);
    expect(tokens).toMatch(/:root\[data-palette="oranje"\] \{\n  --ground: var\(--krijt\);/);
    expect(tokens).toMatch(/:root\[data-palette="hars"\] \{\n  --ground: var\(--espresso\);/);
    const layout = readFileSync(join(root, "src/layouts/BaseLayout.astro"), "utf8");
    expect(layout).toContain(themeColor);
    expect(layout).toContain('<meta name="theme-color" content={themeColor} />');
    expect(layout).toContain("<html lang={locale} data-palette={palette}>");
  });

  // Coachboard's green is Coachboard's: in Court.svelte's copy, in board.css and court-inkt.css
  // only as a selector, and in the scene's colours, where the keeper wears it and the board at
  // the end has it (Kay, 25 November 2026).
  it("has no green anywhere but in Court.svelte's copy, the scene's colours, and in board.css and court-inkt.css as a selector", () => {
    const green = /(#|\b0x)(15803d|16a34a|4ade80|22c55e)\b/i;
    const selector = (file: string, line: string) => /(^|\/)(board|court-inkt)\.css$/.test(file) && /\[fill="#15803d"\].*\{$/.test(line.trim());
    const found = files
      .filter((f) => f !== "src/components/board/Court.svelte" && f !== sceneColours)
      .flatMap((file) =>
        readFileSync(join(root, file), "utf8")
          .split("\n")
          .flatMap((line, i) => (green.test(line) && !selector(file, line) ? [`${file}:${i + 1}`] : [])),
      );
    expect(found).toEqual([]);
  });

  // The Werkbank's court in Coachboard's colours of today (court-inkt.css): each colour of the
  // copy at 4ceafd4 that differs from today's is picked, and given the token with today's value.
  it("gives the court of the copy Coachboard's colours of today, as tokens of Inkt", () => {
    const css = readFileSync(join(root, "src/components/board/court-inkt.css"), "utf8");
    const rules = Object.fromEntries(
      [...css.matchAll(/^\.court-inkt (\w*)\[(fill|stroke)="(#[0-9a-f]{6})"\] \{\n {2}(fill|stroke): (.+);$/gim)].map(([, tag, attr, hex, , value]) => [`${tag}[${attr}=${hex}]`, value]),
    );
    expect(rules).toEqual({
      "[fill=#f1f5f9]": "var(--lichtgrijs)", // the court, #f4f4f6
      "[fill=#dbe4ee]": "color-mix(in srgb, var(--grijsblauw) 21%, var(--lichtgrijs))", // the goal area, #e1e3e8
      "[stroke=#64748b]": "var(--leisteengrijs)", // the lines, #5c6170
      "[stroke=#0f172a]": "var(--donker-inktblauw)", // the arrows and the goal, #1e2235
      "path[fill=#0f172a]": "var(--donker-inktblauw)", // the arrows' heads
      "circle[fill=#0f172a]": "var(--rood)", // the defence, #c8102e
      "[fill=#15803d]": "var(--koningsblauw)", // the attack, #002395
    });
    // The copy's colours are still those: a newer copy would need new selectors.
    const court = readFileSync(join(root, "src/components/board/Court.svelte"), "utf8");
    for (const [name, hex] of Object.entries({ court: "#f1f5f9", area: "#dbe4ee", line: "#64748b", ink: "#0f172a", attack: "#15803d", defence: "#0f172a" })) {
      expect(court).toContain(`${name}: "${hex}",`);
    }
  });
});

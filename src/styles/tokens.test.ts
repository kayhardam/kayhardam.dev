import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The three palettes in tokens.css, as custom properties, and the contrasts the pages
// rely on (WCAG 2.2 AA): text at least 4.5:1, large text and lines (players, the
// ball, the court's lines, the focus ring) at least 3:1. "Oranje" (Kay, 25 November
// 2026) is the landing page's; "Inkt" (Kay, 4 December 2026: Kay's palette, the one
// Coachboard has) the holding page's and the 404 page's; "Hars" (Kay, 15 November 2026) the full page's.

const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");

const ORANJE = {
  krijt: "#f8fafc",
  marine: "#0f172a",
  leisteen: "#475569",
  oranje: "#ea580c",
  "oranje-donker": "#c2410c",
} as const;

const INKT = {
  wit: "#ffffff",
  lichtgrijs: "#f4f4f6",
  "donker-inktblauw": "#1e2235",
  leisteengrijs: "#5c6170",
  donkergrijs: "#4a4f60",
  koningsblauw: "#002395",
  grijsblauw: "#9aa2b4",
  rood: "#c8102e",
} as const;

const HARS = {
  espresso: "#16110d",
  "walnoot-donker": "#261b12",
  walnoot: "#4a3421",
  "walnoot-licht": "#63472d",
  amber: "#ffb300",
  room: "#fff6e8",
  zand: "#d3c4b0",
  gloed: "#ff5a2b",
} as const;

const colours = { ...ORANJE, ...INKT, ...HARS };
type Colour = keyof typeof colours;

/** The colours in the :root block that follows the comment naming the palette. */
function palette(name: string): Record<string, string> {
  const start = css.indexOf(":root {", css.indexOf(`The palette "${name}"`));
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{3,8})\b/gi)].map(([, token, hex]) => [token!, hex!.toLowerCase()]));
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: Colour, b: Colour): number {
  const [hi, lo] = [luminance(colours[a]), luminance(colours[b])].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

describe("the tokens", () => {
  it("have no hex value outside the three palettes", () => {
    const all = [...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{3,8})\b/gi)].map(([, token, hex]) => [token!, hex!.toLowerCase()]);
    expect(Object.fromEntries(all)).toEqual(colours);
    expect(all).toHaveLength(Object.keys(colours).length);
  });

  // The roles the shared parts use (base.css, Header.astro, 404.astro), per palette.
  it("fill the five roles from Inkt, and from Oranje and Hars under data-palette", () => {
    const roles = (selector: string) => {
      const start = css.indexOf(`${selector} {\n  --ground`);
      const block = css.slice(start, css.indexOf("}", start));
      return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*var\(--([\w-]+)\)/g)].map(([, role, token]) => [role!, token!]));
    };
    expect(roles(":root")).toEqual({ ground: "wit", "on-ground": "donker-inktblauw", second: "leisteengrijs", accent: "koningsblauw", "on-accent": "wit" });
    expect(roles(':root[data-palette="oranje"]')).toEqual({ ground: "krijt", "on-ground": "marine", second: "leisteen", accent: "oranje", "on-accent": "marine" });
    expect(roles(':root[data-palette="hars"]')).toEqual({ ground: "espresso", "on-ground": "room", second: "zand", accent: "amber", "on-accent": "espresso" });
  });
});

describe("the palette Oranje", () => {
  it("is exactly the five colours, as custom properties", () => {
    expect(palette("Oranje")).toEqual(ORANJE);
  });

  // Text: the foreground on the background it stands on.
  it.each<[Colour, Colour]>([
    ["marine", "krijt"], // the header, the statement's first sentence, the steps, the sentence about Coachboard, the 404 page
    ["oranje-donker", "krijt"], // the statement's second sentence, the steps' counters, a link under the pointer
    ["leisteen", "krijt"], // secondary text: the other language, the attack's title
    ["marine", "oranje"], // the button
    ["krijt", "oranje-donker"], // the button under the pointer
    ["krijt", "marine"], // the address on the foot
  ])("text: %s on %s is at least 4.5:1", (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  // Lines: what has to be seen against what it touches.
  it.each<[Colour, Colour]>([
    ["oranje", "krijt"], // the focus ring on the ground, the line under a link, an attacker's disc
    ["oranje", "marine"], // the focus ring and the line under the address, on the foot
    ["krijt", "marine"], // the ring's krijt edge, on the foot
  ])("a line: %s on %s is at least 3:1", (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
  });
});

describe("the palette Inkt", () => {
  it("is exactly Kay's seven colours and Coachboard's red, as custom properties", () => {
    expect(palette("Inkt")).toEqual(INKT);
  });

  // Text: the foreground on the background it stands on.
  it.each<[Colour, Colour]>([
    ["donker-inktblauw", "wit"], // the header, the 404 page
    ["donker-inktblauw", "lichtgrijs"], // the statement's first sentence, the sentence about Coachboard, the link
    ["leisteengrijs", "wit"], // secondary text: the other language, the 404 page's sentence
    ["leisteengrijs", "lichtgrijs"],
    ["donkergrijs", "wit"], // tertiary text
    ["koningsblauw", "lichtgrijs"], // the statement's second sentence, the link under the pointer
    ["koningsblauw", "wit"], // a link under the pointer, on the 404 page
    ["wit", "donker-inktblauw"], // the address on the foot
    ["grijsblauw", "donker-inktblauw"], // light text on a dark surface, as on Coachboard's foot
    ["wit", "koningsblauw"], // the status "Live", a label on an attacker
    ["wit", "rood"], // the keeper's label on the court
    ["rood", "wit"], // the statement's last full stop
  ])("text: %s on %s is at least 4.5:1", (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  // Lines: what has to be seen against what it touches.
  it.each<[Colour, Colour]>([
    ["koningsblauw", "wit"], // the focus ring on the ground, the line under a link on the 404 page
    ["koningsblauw", "lichtgrijs"], // the focus ring on the stage, the line under the link, an attacker on the court
    ["rood", "lichtgrijs"], // a defender on the court
    ["leisteengrijs", "lichtgrijs"], // the court's lines
    ["wit", "donker-inktblauw"], // the ring's white edge, on the dark foot
  ])("a line: %s on %s is at least 3:1", (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
  });
});

// Known short, and how the page covers it: the focus ring in royal blue on the dark foot
// (the address) is too faint, so the ring's white edge (base.css) is what shows there. The
// red line under the address is too faint as well: the address is the foot's only text, in
// white, so it doesn't need its line to be seen as a link.
describe("the palette Inkt on the foot", () => {
  it("needs the ring's white edge on the dark foot", () => {
    expect(contrast("koningsblauw", "donker-inktblauw")).toBeLessThan(3);
    expect(contrast("wit", "donker-inktblauw")).toBeGreaterThanOrEqual(3);
  });

  it("has a red line under the address that is decoration, not the link's only sign", () => {
    expect(contrast("rood", "donker-inktblauw")).toBeLessThan(3);
    expect(contrast("wit", "donker-inktblauw")).toBeGreaterThanOrEqual(4.5);
  });
});

describe("the palette Hars", () => {
  it("is exactly the eight colours, as custom properties", () => {
    expect(palette("Hars")).toEqual(HARS);
  });

  // Text: the foreground on the background it stands on.
  it.each<[Colour, Colour]>([
    ["room", "espresso"], // running text, the header
    ["room", "walnoot-donker"], // the hero
    ["zand", "espresso"], // secondary text
    ["zand", "walnoot-donker"],
    ["amber", "espresso"], // the figures
    ["amber", "walnoot-donker"], // "Stap n/4", a step line's number
    ["espresso", "amber"], // the button, the active step line, the closing section
    ["room", "walnoot"], // a label on the court, "bal [x, y]"
  ])("text: %s on %s is at least 4.5:1", (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  // Lines and shapes: what has to be seen against what it touches.
  it.each<[Colour, Colour]>([
    ["room", "walnoot"], // the court's lines, arrows, the players' edges
    ["room", "walnoot-licht"], // the 6-metre line, the goal area
    ["amber", "walnoot"], // an attacker
    ["amber", "walnoot-licht"],
    ["gloed", "walnoot"], // the ball
    ["gloed", "espresso"], // the ball against its own edge
    ["amber", "walnoot-donker"], // the focus ring on the hero
    ["amber", "espresso"], // the focus ring on the ground
    ["espresso", "amber"], // the ring's espresso edge, on the amber closing section
  ])("a line: %s on %s is at least 3:1", (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
  });

  // Known short, and how the page covers it: a defender (espresso) on the court
  // has an edge in room; the ball (gloed) in the goal area, where it lies after
  // the shot, gets a thin room ring around its espresso edge (agreed with Kay).
  it("needs an edge for a defender and for the ball in the goal area", () => {
    expect(contrast("espresso", "walnoot")).toBeLessThan(3);
    expect(contrast("gloed", "walnoot-licht")).toBeLessThan(3);
    expect(contrast("room", "walnoot")).toBeGreaterThanOrEqual(3);
    expect(contrast("room", "walnoot-licht")).toBeGreaterThanOrEqual(3);
  });
});

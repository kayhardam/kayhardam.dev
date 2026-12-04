// The palette the site is in (src/styles/tokens.css): BaseLayout.astro puts it on <html>,
// and the parts every page shares take their colours from it. "inkt" since the holding page came
// back (Kay, 30 November 2026), and for the Werkbank (Kay, 4 December 2026). "oranje" is the landing
// page's, "hars" the full page's: to bring one of them back, set its palette here too (AGENTS.md).
export type Palette = "oranje" | "inkt" | "hars";

export const palette: Palette = "inkt";

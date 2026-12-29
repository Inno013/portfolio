/**
 * Pixel art as text: one character per pixel, "." is transparent.
 * Colours are CSS values, so a sprite can follow the day and night palettes.
 */
export interface Sprite {
  rows: string[];
  colors: Record<string, string>;
}

export const hero: Sprite = {
  colors: { h: "#3b2418", s: "#e0a878", e: "#16121f", c: "#2fae66", b: "#8a5a2b", p: "#2b3350", k: "#16121f" },
  rows: [
    "....hhhh....",
    "...hhhhhh...",
    "...hsssss...",
    "...sesses...",
    "...ssssss...",
    "....ssss....",
    "..ccccccbb..",
    ".sccccccbbs.",
    ".s.cccccbb..",
    "...pppppp...",
    "...pp..pp...",
    "...kk..kk...",
  ],
};

const block: Sprite = { colors: { x: "currentColor" }, rows: ["xxxx", "x..x", "x..x", "xxxx"] };

/** Placeholder blocks, to be drawn. */
export const navIcons = {
  hero: block,
  skills: block,
  projects: block,
  journey: block,
  contact: block,
  sun: block,
  moon: block,
  school: block,
  house: block,
};

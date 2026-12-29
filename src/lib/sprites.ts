/**
 * Pixel art as text: one character per pixel, "." is transparent.
 * Colours are CSS values, so a sprite can follow the day and night palettes.
 */
export interface Sprite {
  rows: string[];
  colors: Record<string, string>;
}

/** Original 16x20 courier hero with cap, scarf, travel tunic, and letter satchel. */
export const hero: Sprite = {
  colors: {
    o: "#121620", // pixel outline
    c: "#c84f36", // courier cap & scarf
    C: "#e87659", // cap highlight
    h: "#4c2f1d", // chestnut hair
    s: "#f2c195", // warm skin
    S: "#d69c6d", // skin shade
    e: "#121620", // eyes
    t: "#2b6f60", // courier tunic
    T: "#479985", // tunic highlight
    b: "#784824", // leather satchel & strap
    B: "#a86b3a", // leather highlight
    g: "#f0be4a", // brass buckle
    w: "#f8f1dc", // parchment letter peeking from satchel
    p: "#2c3952", // travel trousers
    k: "#3b2517", // boots
  },
  rows: [
    "....ooooooo.....",
    "...oCCccccco....",
    "..oCcccccccco...",
    "..oocccccccooo..",
    "...ohssssssho...",
    "...osesSsseso...",
    "...osssssssso...",
    "....oSssssSo....",
    "...ooccccccoo...",
    "..oTbTTTTTTto...",
    ".osTbbTTTTtTso..",
    ".osTTbbTTttTwo..",
    ".oS.oTbbtbBwo...",
    "....oTTgbBBBo...",
    "....oppppbBBo...",
    "....oppppbbo....",
    "....oppooppo....",
    "....oppooppo....",
    "...okkkookkko...",
    "...oooo..oooo...",
  ],
};

/** 12x12 pixel icons for navigation, theme toggle, and world map stops. */
export const navIcons = {
  // Courier cap emblem
  hero: {
    colors: {
      o: "var(--border-outer)",
      c: "var(--terracotta)",
      h: "var(--lamp-glow)",
      w: "#f2c195",
      s: "#d69c6d",
    },
    rows: [
      "............",
      "....oooo....",
      "...occcco...",
      "..occhccco..",
      "..occhhcco..",
      ".ooccccccoo.",
      ".oooooooooo.",
      "..oowwwwoo..",
      "..owwoswwo..",
      "...oossoo...",
      "....oooo....",
      "............",
    ],
  },
  // Armory gleaming blade
  skills: {
    colors: {
      o: "var(--border-outer)",
      s: "var(--steel-hi)",
      m: "var(--steel-lo)",
      g: "var(--lamp-glow)",
      h: "var(--terracotta)",
    },
    rows: [
      "........ooo.",
      ".......osso.",
      "......ossmo.",
      ".....ossmo..",
      "....ossmo...",
      "..ooosmo....",
      ".oggggo.....",
      "..oggo......",
      "..ohggo.....",
      ".ohho.oo....",
      ".ooo........",
      "............",
    ],
  },
  // Pinned quest scroll with wax seal
  projects: {
    colors: {
      o: "var(--border-outer)",
      p: "var(--paper)",
      m: "var(--paper-shade)",
      r: "var(--terracotta)",
      g: "var(--lamp-glow)",
    },
    rows: [
      "..oooooooo..",
      ".oggggggggo.",
      "..oppppppo..",
      "..opmmmppo..",
      "..oppppppo..",
      "..opmmmmpo..",
      "..oppppppo..",
      "..opppprro..",
      "..opppprro..",
      "..oppppppo..",
      ".oggggggggo.",
      "..oooooooo..",
    ],
  },
  // Overworld folded map & trail
  journey: {
    colors: {
      o: "var(--border-outer)",
      l: "var(--leaf)",
      p: "var(--paper)",
      w: "var(--sky-accent)",
      r: "var(--terracotta)",
    },
    rows: [
      "............",
      ".oooooooooo.",
      ".olllppwwwo.",
      ".ollppwwwwo.",
      ".ollpprrllo.",
      ".ollppprllo.",
      ".ollllppplo.",
      ".owwlllpppo.",
      ".owwwlllllo.",
      ".oooooooooo.",
      "............",
      "............",
    ],
  },
  // Sealed letter envelope
  contact: {
    colors: {
      o: "var(--border-outer)",
      p: "var(--paper)",
      m: "var(--paper-shade)",
      r: "var(--terracotta)",
    },
    rows: [
      "............",
      ".oooooooooo.",
      ".oppppppppo.",
      ".omppppppmo.",
      ".opmppppmpo.",
      ".oppmrrmppo.",
      ".oppprrpppo.",
      ".opmppppmpo.",
      ".omppppppmo.",
      ".oooooooooo.",
      "............",
      "............",
    ],
  },
  // Morning sun
  sun: {
    colors: {
      g: "var(--accent)",
      h: "var(--lamp-glow)",
    },
    rows: [
      ".....gg.....",
      "..g..gg..g..",
      "...g....g...",
      "....gggg....",
      "...gghhgg...",
      "gg.ghhhhg.gg",
      "gg.ghhhhg.gg",
      "...gghhgg...",
      "....gggg....",
      "...g....g...",
      "..g..gg..g..",
      ".....gg.....",
    ],
  },
  // Crescent moon & stars
  moon: {
    colors: {
      g: "var(--lamp-glow)",
      s: "var(--paper)",
    },
    rows: [
      "............",
      "....gggg.s..",
      "..ggggg.....",
      ".gggg.......",
      ".ggg....s...",
      ".ggg........",
      ".ggg........",
      ".gggg.......",
      "..ggggg..s..",
      "....gggg....",
      "............",
      "............",
    ],
  },
  // Study stop: academy bell-tower
  school: {
    colors: {
      o: "var(--border-outer)",
      r: "var(--sky-accent)",
      w: "var(--paper)",
      g: "var(--lamp-glow)",
      d: "var(--trunk)",
    },
    rows: [
      ".....oo.....",
      "....orro....",
      "...orrrro...",
      "..orrrrrro..",
      ".oorrrrrroo.",
      "..owwwwwwo..",
      "..owgwwgwo..",
      "..owwwwwwo..",
      "..owwddwwo..",
      "..owwddwwo..",
      ".oooooooooo.",
      "............",
    ],
  },
  // Work stop: guild workshop house
  house: {
    colors: {
      o: "var(--border-outer)",
      r: "var(--terracotta)",
      w: "var(--paper)",
      g: "var(--lamp-glow)",
      d: "var(--trunk)",
    },
    rows: [
      "........oo..",
      "....oooo.ro.",
      "...orrrrroo.",
      "..orrrrrrro.",
      ".orrrrrrrrro",
      ".ooooooooooo",
      "..owwwwwwo..",
      "..owgwwdwo..",
      "..owgwwdwo..",
      "..owwwwdwo..",
      ".oooooooooo.",
      "............",
    ],
  },
} satisfies Record<string, Sprite>;

/** Decorative environment sprites for the hero scenery, map terrain, and post office. */
export const sceneSprites = {
  pine: {
    colors: {
      o: "var(--border-outer)",
      d: "var(--tree-dark)",
      m: "var(--tree-mid)",
      h: "var(--tree-hi)",
      k: "var(--trunk)",
    },
    rows: [
      "......oo......",
      ".....ohmo.....",
      "....ohmmmo....",
      "...ohmmdmmo...",
      "....oohmoo....",
      "...ohmmmmmo...",
      "..ohmmmdmmmo..",
      ".ohmmdmmmmdmo.",
      "...oohmmmoo...",
      "..ohmmmmmmmo..",
      ".ohmmdmmmmmdo.",
      "ohmmdmmmmdmmdo",
      "oooooooooooooo",
      ".....okko.....",
      ".....okko.....",
      ".....okko.....",
      "....ookkoo....",
      "....oooooo....",
    ],
  },
  oak: {
    colors: {
      o: "var(--border-outer)",
      d: "var(--tree-dark)",
      m: "var(--tree-mid)",
      h: "var(--tree-hi)",
      k: "var(--trunk)",
    },
    rows: [
      "....oooooo....",
      "..oohhmmhhoo..",
      ".ohhhmmmmmmmo.",
      ".ohmmmmmmmdmo.",
      "ohmmhhmmmmmdmo",
      "ohmmmmmmmmdmdo",
      "ommdmmmmmdmmdo",
      ".ommdmmmddmdo.",
      "..oomddmddoo..",
      "....ookkoo....",
      ".....okko.....",
      ".....okko.....",
      ".....okko.....",
      "....ookkoo....",
      "....oooooo....",
    ],
  },
  lamp: {
    colors: {
      o: "var(--border-outer)",
      i: "var(--border-frame)",
      g: "var(--lamp-glow)",
      w: "var(--paper)",
    },
    rows: [
      "..oooo..",
      ".oiiiio.",
      "ooggggoo",
      ".ogwwgo.",
      ".oggggo.",
      "..oooo..",
      "...oi...",
      "...oi...",
      "...oi...",
      "...oi...",
      "...oi...",
      "...oi...",
      "...oi...",
      "..oii...",
      ".oiiiio.",
      ".oooooo.",
    ],
  },
  cloud: {
    colors: {
      c: "var(--cloud)",
      s: "var(--cloud-shade)",
    },
    rows: [
      ".....ccccc........",
      "...ccccccccc......",
      "..cccccccccccc....",
      ".cccccccccccccc...",
      "cccccccccccccccc..",
      ".sssssssssssssscc.",
      "..ssssssssssssss..",
    ],
  },
  tower: {
    colors: {
      o: "var(--border-outer)",
      r: "var(--terracotta)",
      s: "var(--stone)",
      d: "var(--stone-shade)",
      g: "var(--lamp-glow)",
    },
    rows: [
      ".......oo.......",
      ".......orr......",
      ".......orrr.....",
      ".......oo.......",
      ".....oooooo.....",
      "....orrrrrro....",
      "...orrrrrrrro...",
      "..oooooooooooo..",
      "...osssssssso...",
      "...osssggssso...",
      "...osssggssso...",
      "...ossssssdso...",
      "...ossssssdso...",
      "..oossssssddoo..",
      "..ossssssssddo..",
      "..osssddsssddo..",
      "..ossssssssddo..",
      "..ossssssssddo..",
      "..osssddsssddo..",
      "..osssddsssddo..",
      ".oooooooooooooo.",
    ],
  },
  mailbox: {
    colors: {
      o: "var(--border-outer)",
      b: "var(--sky-accent)",
      r: "var(--terracotta)",
      w: "var(--paper)",
      k: "var(--trunk)",
    },
    rows: [
      "........oo..",
      "..oooooo.ro.",
      ".obbbbbboro.",
      "obwwwwbboro.",
      "obwwwwbbbo..",
      "obbbbbbbbo..",
      "oooooooooo..",
      "....okko....",
      "....okko....",
      "....okko....",
      "....okko....",
      "....okko....",
      "...ookkoo...",
      "...oooooo...",
    ],
  },
} satisfies Record<string, Sprite>;

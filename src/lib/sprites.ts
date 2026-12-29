/**
 * Pixel art as text: one character per pixel, "." is transparent.
 * Colours are CSS values, so a sprite can follow the day and night palettes.
 */
export interface Sprite {
  rows: string[];
  colors: Record<string, string>;
}

/** Original 16x20 hooded courier hero in a mustard cloak with a letter satchel. */
export const hero: Sprite = {
  colors: {
    o: "#121620", // pixel outline
    m: "#d49a2a", // mustard cloak & hood
    M: "#efc15a", // cloak highlight
    d: "#8f6218", // cloak & hood shadow
    h: "#2c2433", // dark hair fringe under hood
    s: "#f0c49a", // warm skin
    S: "#d49e72", // skin shade
    e: "#121620", // eyes
    t: "#385273", // slate-indigo travel tunic
    T: "#55759c", // tunic highlight
    b: "#5e3a20", // leather satchel & strap
    B: "#8c5832", // leather highlight
    w: "#f8f1dc", // parchment letter peeking from satchel
    r: "#c9543e", // wax seal on letter
    p: "#263042", // travel trousers
    k: "#3b281c", // travel boots
  },
  rows: [
    ".....ooooo......",
    "....oMMmmmoo....",
    "...oMMmmmmmdo...",
    "..oMmdhhhhddmo..",
    "..omdhsssshdmo..",
    "..omdsessesdmo..",
    "..omdssssssdmo..",
    "...omdSssSdmo...",
    "..ooMMddddMMoo..",
    ".oMMmbtTTtmmMo..",
    ".oMmmtbTTtmmmoo.",
    ".ommmtTbTTtbwwo.",
    ".osmmtTTbTbbwro.",
    "..oomtTTtbBBwwo.",
    "..oomppppbBBBo..",
    "...odppppbbboo..",
    "....oppooppo....",
    "....oppooppo....",
    "...okkkookkko...",
    "...oooo..oooo...",
  ],
};

/** 12x12 pixel icons for navigation, theme toggle, and world map stops. */
export const navIcons = {
  // Hooded courier portrait in mustard cloak
  hero: {
    colors: {
      o: "var(--border-outer)",
      m: "#d49a2a",
      M: "#efc15a",
      d: "#8f6218",
      h: "#2c2433",
      s: "#f0c49a",
      e: "#121620",
      t: "#385273",
      T: "#55759c",
      b: "#5e3a20",
    },
    rows: [
      "....oooo....",
      "...oMMmmo...",
      "..oMMmmmmo..",
      ".oMmdhhddmo.",
      ".omdssssdmo.",
      ".omdessedmo.",
      ".omdssssdmo.",
      "..omddddmo..",
      ".oMMmttmmMo.",
      ".oMmbtTtmMo.",
      ".ommttttmmo.",
      ".oooooooooo.",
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
  tuft: {
    colors: {
      h: "var(--grass-hi)",
      l: "var(--grass-lo)",
    },
    rows: [
      "..h..h..",
      ".hh.hh..",
      "h.hhh.h.",
      ".llllll.",
    ],
  },
  flowers: {
    colors: {
      w: "var(--paper)",
      y: "var(--lamp-glow)",
      p: "var(--terracotta)",
      h: "var(--grass-hi)",
      l: "var(--grass-lo)",
    },
    rows: [
      "..w....p..",
      ".wyw..pyp.",
      "..w....p..",
      "..h.h..h..",
      ".hhhh.hh..",
      "..ll..ll..",
    ],
  },
  pond: {
    colors: {
      g: "var(--grass-lo)",
      e: "var(--water-edge)",
      w: "var(--water)",
      h: "var(--water-hi)",
      r: "var(--tree-hi)",
    },
    rows: [
      ".....gggggggggg.....",
      "...ggeewwwwwwweegg..",
      "..geewwhhwwwwwwweeg.",
      ".gewwwwwwwwwwwwwwerg",
      ".gewwwwwwwwwhhwwwerg",
      ".gewwwwwwwwwwwwwwerg",
      "..geewhhwwwwwwwweeg.",
      "...ggeewwwwwwweegg..",
      ".....gggggggggg.....",
    ],
  },
} satisfies Record<string, Sprite>;

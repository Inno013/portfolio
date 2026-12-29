import { gameSprites, sceneSprites, type Sprite } from "../lib/sprites";
import { bugX, type GameEvent, LIFT, type State } from "./sim";
import type { Content, World } from "./world";

/** Sprites that stand for a kind of stop. Projects take turns. */
const CITY = ["cityA", "cityB", "cityC"] as const;
const BILLBOARD = { x: 8, y: 5, w: 40, h: 24 };
const LABEL_MAX = 104; // longer names are drawn narrower, so neighbours never overlap
const FONT = '"Jersey 15", monospace';

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

/** A steady pseudo-random number between 0 and 1, so the scenery is the same on every visit. */
const chance = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

export function createView(canvas: HTMLCanvasElement, world: World, content: Content) {
  const ctx = canvas.getContext("2d")!;
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const all: Record<string, Sprite> = { ...sceneSprites, ...gameSprites };

  // ---- Colours and sprites follow day and night ----
  let colors: Record<string, string> = {};
  let art: Record<string, HTMLCanvasElement> = {};
  function paint() {
    const css = getComputedStyle(root);
    const value = (name: string) => css.getPropertyValue(name).trim();
    const names =
      "sky-top sky-mid sky-low hill-far hill-near grass grass-hi grass-lo path path-hi path-edge bg-elevated border-outer border-frame ink accent accent-ink leaf terracotta lamp-glow star-opacity";
    colors = Object.fromEntries(names.split(" ").map((n) => [n, value(`--${n}`)]));
    art = Object.fromEntries(
      Object.entries(all).map(([name, sprite]) => {
        const image = document.createElement("canvas");
        image.width = sprite.rows[0].length;
        image.height = sprite.rows.length;
        const c = image.getContext("2d")!;
        sprite.rows.forEach((row, y) =>
          [...row].forEach((key, x) => {
            if (key === ".") return;
            const color = sprite.colors[key];
            c.fillStyle = color.startsWith("var(") ? value(color.slice(4, -1).split(",")[0].trim()) : color;
            c.fillRect(x, y, 1, 1);
          }),
        );
        return [name, image];
      }),
    );
  }
  paint();
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ["class"] });

  // ---- Skill icons and project pictures come from the page ----
  const icons = world.tokens.map(({ skill }) => {
    const svg = document.querySelector(`[data-skill="${CSS.escape(skill)}"] svg`);
    const path = svg?.querySelector("path")?.getAttribute("d");
    return path ? new Path2D(path) : null;
  });
  const pictures = content.projects.map(({ id }) => {
    const src = document.querySelector<HTMLAnchorElement>(`[data-panel="${CSS.escape(id)}"] .shots a`)?.href;
    if (!src) return null;
    const image = new Image();
    image.src = src;
    return image;
  });

  // ---- Size: every game pixel covers whole screen pixels, with about 200 of them across a phone ----
  let scale = 1;
  let width = 0;
  let height = 0;
  let ground = 0;
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 3);
    const zoom = Math.min(w > 1800 ? 5 : 3, Math.max(1, Math.floor(h / 150)), w / 200);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    scale = Math.max(1, Math.round(zoom * ratio));
    width = canvas.width / scale;
    height = canvas.height / scale;
    ground = Math.round(height * (height > width ? 0.62 : 0.72));
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  let eye = NaN; // where the camera glides to, camera is that on whole device pixels
  let camera = 0;
  let clock = 0;
  let bits: Bit[] = [];

  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  /** Draws a sprite standing on the road: x is its middle, y the height of its lowest row. */
  function put(name: string, x: number, y = 0, flip = false) {
    const image = art[name];
    if (!image) return;
    const left = Math.round(x - image.width / 2);
    const top = Math.round(ground - y - image.height);
    if (left > camera + width || left + image.width < camera) return;
    if (!flip) return void ctx.drawImage(image, left, top);
    ctx.save();
    ctx.translate(left + image.width, top);
    ctx.scale(-1, 1);
    ctx.drawImage(image, 0, 0);
    ctx.restore();
  }
  /** A framed label, its middle at x and its lower edge at height y. */
  function label(text: string, x: number, y: number, size = 10, highlight = false) {
    ctx.font = `${size}px ${FONT}`;
    const w = Math.min(LABEL_MAX, Math.ceil(ctx.measureText(text).width)) + 8;
    const left = Math.round(x - w / 2);
    const top = Math.round(ground - y - size - 3);
    rect(colors["border-outer"], left - 1, top - 1, w + 2, size + 5);
    rect(highlight ? colors.accent : colors["bg-elevated"], left, top, w, size + 3);
    ctx.fillStyle = highlight ? colors["accent-ink"] : colors.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, left + w / 2, top + (size + 3) / 2 + 0.5, LABEL_MAX);
  }
  function burst(x: number, y: number, count: number, palette: string[]) {
    if (calm.matches) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 20 + Math.random() * 60;
      bits.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed + 40, life: 0.5 + Math.random() * 0.4, color: palette[i % palette.length] });
    }
  }

  function scenery() {
    const depth = (share: number) => (calm.matches ? camera : camera * share);
    rect(colors["sky-top"], camera, 0, width, ground * 0.4);
    rect(colors["sky-mid"], camera, ground * 0.4, width, ground * 0.32);
    rect(colors["sky-low"], camera, ground * 0.72, width, ground * 0.28);
    if (Number(colors["star-opacity"]) > 0) {
      for (let i = 0; i < 40; i++) {
        rect(i % 5 ? colors.ink : colors.accent, camera + chance(i) * width, chance(i + 50) * ground * 0.45, 1, 1);
      }
    }
    /** Repeats something every `gap` pixels on a layer that moves with a share of the camera. */
    const layer = (share: number, gap: number, each: (x: number, n: number) => void) => {
      const offset = camera - depth(share);
      for (let n = Math.floor((depth(share) - gap) / gap); n * gap < depth(share) + width + gap; n++) each(n * gap + offset, n);
    };
    layer(0.12, 130, (x, n) => put("cloud", x + chance(n) * 60, ground * 0.62 + chance(n + 9) * ground * 0.22));
    layer(0.25, 46, (x, n) => {
      const h = 22 + Math.round(chance(n + 3) * 5) * 6;
      rect(colors["hill-far"], Math.round(x), ground - h, 47, h);
    });
    layer(0.45, 38, (x, n) => {
      const h = 8 + Math.round(chance(n + 31) * 4) * 5;
      rect(colors["hill-near"], Math.round(x), ground - h, 39, h);
    });

    // Road, with the verge the wheels stand on
    rect(colors["grass"], camera, ground - 5, width, 5);
    rect(colors["path-edge"], camera, ground, width, 2);
    rect(colors.path, camera, ground + 2, width, 16);
    rect(colors["path-edge"], camera, ground + 18, width, 2);
    layer(1, 26, (x) => rect(colors["path-hi"], x, ground + 9, 12, 2));
    rect(colors.grass, camera, ground + 20, width, height);
    layer(1, 34, (x, n) => rect(n % 2 ? colors["grass-hi"] : colors["grass-lo"], x + chance(n) * 20, ground + 28 + chance(n + 7) * 40, 6, 2));

    // Trees and small things, away from places and gates
    layer(1, 58, (x, n) => {
      const at = x + chance(n + 70) * 26;
      const busy =
        world.stops.some((s) => Math.abs(s.x - at) < 62) ||
        world.gates.some((g) => at > g.x - 26 && at < g.x + 66) ||
        world.tokens.some((t) => t.y < 20 && Math.abs(t.x - at) < 24);
      if (busy || at < 6 || at > world.width) return;
      put(["pine", "oak", "bush", "pine", "lamp", "fence", "oak", "bench", "flowers", "bush"][Math.floor(chance(n + 5) * 10)], at);
    });
  }

  function places(state: State) {
    let city = 0;
    let project = 0;
    for (const stop of world.stops) {
      const done = state.visited.includes(stop.id);
      let sprite = { home: "home", project: "", study: "school", work: "office", post: "postOffice" }[stop.kind];
      if (stop.kind === "project") sprite = CITY[city++ % CITY.length];
      put(sprite, stop.x);
      const top = art[sprite]?.height ?? 40;
      if (stop.kind === "project") {
        const x = Math.round(stop.x - art[sprite].width / 2) + BILLBOARD.x;
        const y = ground - top + BILLBOARD.y;
        const picture = pictures[project++];
        if (picture?.complete && picture.naturalWidth) {
          // Fills the billboard, cutting off what sticks out
          const share = Math.max(BILLBOARD.w / picture.naturalWidth, BILLBOARD.h / picture.naturalHeight);
          const [w, h] = [BILLBOARD.w / share, BILLBOARD.h / share];
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(picture, (picture.naturalWidth - w) / 2, 0, w, h, x, y, BILLBOARD.w, BILLBOARD.h);
          ctx.imageSmoothingEnabled = false;
        } else ctx.drawImage(art.blueprint, x, y);
        if (done) put("parcel", stop.x + 18);
      }
      label(stop.label, stop.x, top + 5, 10, !done);
    }
  }

  function gates(state: State) {
    world.gates.forEach((gate, g) => {
      const lifted = Math.max(0, Math.min(1, state.gates[g] / (LIFT * 0.85)));
      const pivot = gate.x + 34;
      ctx.save();
      ctx.translate(pivot, ground - 14);
      ctx.rotate(lifted * 1.35);
      for (let i = 0; i < 6; i++) rect(i % 2 ? colors.terracotta : "#f3ead8", -36 + i * 6, -2, 6, 4);
      ctx.restore();
      put("gateBooth", pivot + 9);
      label(gate.label, gate.x + 20, 62, 12, state.gates[g] < 0);
    });
  }

  function things(state: State) {
    world.tokens.forEach((token, i) => {
      if (state.tokens[i] || token.x < camera - 40 || token.x > camera + width + 40) return;
      const bob = calm.matches ? 0 : Math.round(Math.sin(clock * 3 + i));
      put(Math.floor(clock * 1.5 + i) % 4 ? "token" : "tokenShine", token.x, token.y - 9 + bob);
      if (icons[i]) {
        ctx.save();
        ctx.translate(token.x - 5, ground - token.y - bob - 5);
        ctx.scale(10 / 24, 10 / 24);
        ctx.fillStyle = "#16202e";
        ctx.fill(icons[i]);
        ctx.restore();
      }
      label(token.skill, token.x, token.y + 13, 9);
    });
    world.coffees.forEach((cup, i) => state.coffees[i] && put("coffee", cup.x, cup.y - 6));
    world.bugs.forEach((bug, i) => {
      if (!state.bugs[i]) return put("bugFlat", bug.x);
      const goesRight = Math.cos(state.time * 0.9 + bug.x) > 0;
      put(Math.floor(clock * 6) % 2 ? "bugA" : "bugB", bugX(bug, state.time), 0, !goesRight);
    });
  }

  return {
    /** Puts the camera straight on the courier, after fast travel or when the game comes on screen. */
    cut: () => void (eye = NaN),

    react(event: GameEvent, state: State) {
      const y = state.y + 14;
      if (event.type === "token") burst(world.tokens[event.index].x, world.tokens[event.index].y, 8, [colors.accent, colors["lamp-glow"]]);
      if (event.type === "gate" && event.perfect) burst(state.x + 20, 50, 30, [colors.accent, colors.leaf, colors.terracotta, colors.ink]);
      if (event.type === "squash") burst(state.x, 4, 10, [colors.leaf, colors.ink]);
      if (event.type === "bump") burst(state.x, y, 6, [colors.terracotta]);
      if (event.type === "coffee") burst(state.x, y, 10, [colors.ink, colors["path-hi"]]);
      if (event.type === "stop" && event.id === "post") burst(state.x, 50, 50, [colors.accent, colors.leaf, colors.terracotta, colors.ink]);
    },

    draw(state: State, dt: number) {
      if (!width) resize();
      clock += dt;
      const lookAhead = state.facing * width * 0.2;
      const target = Math.max(0, Math.min(world.width - width, state.x - width / 2 + lookAhead));
      eye = Number.isNaN(eye) || calm.matches ? target : eye + (target - eye) * Math.min(1, dt * 5);

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.imageSmoothingEnabled = false;
      camera = Math.round(eye * scale) / scale; // otherwise thin gaps open between the tiles
      ctx.translate(-camera, 0);

      scenery();
      places(state);
      gates(state);
      things(state);

      const moving = Math.abs(state.vx) > 4;
      const rider = state.y > 0 ? "riderJump" : moving && Math.floor(clock * 10) % 2 ? "riderB" : "riderA";
      put(rider, state.x, state.y, state.facing < 0);
      if (moving && state.boost) burst(state.x - state.facing * 14, 4, 1, [colors["lamp-glow"]]);

      bits = bits.filter((bit) => (bit.life -= dt) > 0);
      for (const bit of bits) {
        bit.vy -= 220 * dt;
        bit.x += bit.vx * dt;
        bit.y = Math.max(0, bit.y + bit.vy * dt);
        rect(bit.color, Math.round(bit.x), Math.round(ground - bit.y), 2, 2);
      }
    },
  };
}

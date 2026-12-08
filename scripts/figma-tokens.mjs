#!/usr/bin/env node
// Turns src/styles/tokens.css into figma/tokens.json: every Trivis-palette token resolved to
// sRGB for Light and Dark, ready to upsert into Figma variables. No dependencies.
//
//   node scripts/figma-tokens.mjs          write figma/tokens.json
//   node scripts/figma-tokens.mjs --check  exit 1 if figma/library.json was synced from an
//                                          older tokens.css (compares the sha256)
//
// Only the Trivis palette (:root and .dark) is exported. The .theme-* palettes are user
// options in Appearance and are not in the Figma library. See docs/20-figma.md.

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cssPath = join(root, "src/styles/tokens.css");
const outDir = join(root, "figma");
const css = readFileSync(cssPath, "utf8");
const sha256 = createHash("sha256").update(css).digest("hex");

if (process.argv.includes("--check")) {
  const lib = join(outDir, "library.json");
  if (!existsSync(lib)) {
    console.error("figma/library.json is missing: the library has never been synced.");
    process.exit(1);
  }
  const synced = JSON.parse(readFileSync(lib, "utf8")).tokens?.sha256;
  if (synced !== sha256) {
    console.error(
      "tokens.css changed since the Figma library was last synced.\n" +
        "Run `node scripts/figma-tokens.mjs`, then the sync in docs/20-figma.md.",
    );
    process.exit(1);
  }
  console.log("Figma library tokens are in sync with tokens.css.");
  process.exit(0);
}

// ---------------------------------------------------------------- parse the two blocks

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");

function block(selectorRe) {
  const src = stripComments(css);
  const m = selectorRe.exec(src);
  if (!m) throw new Error(`block not found: ${selectorRe}`);
  let depth = 0;
  let i = m.index + m[0].length - 1; // at the "{"
  const start = i + 1;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}" && --depth === 0) break;
  }
  const decls = {};
  for (const d of src.slice(start, i).split(";")) {
    const mm = /^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/.exec(d);
    if (mm) decls[mm[1]] = mm[2].replace(/\s+/g, " ");
  }
  return decls;
}

const light = block(/(^|\n)\s*:root\s*\{/);
const dark = { ...light, ...block(/(^|\n)\s*\.dark\s*\{/) };
const themeInline = block(/(^|\n)\s*@theme inline\s*\{/);

// ---------------------------------------------------------------- resolve and convert

function resolve(value, decls, seen = new Set()) {
  return value.replace(/var\((--[\w-]+)\)/g, (_, name) => {
    if (seen.has(name)) throw new Error(`cycle at ${name}`);
    if (!(name in decls)) throw new Error(`unknown token ${name}`);
    return resolve(decls[name], decls, new Set([...seen, name]));
  });
}

// OKLCH -> linear sRGB (Björn Ottosson's matrices). Unclamped: may fall outside [0, 1].
function oklchToLinearSrgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

// Linear sRGB -> XYZ (D65) -> linear Display P3.
const mul = (M, v) => M.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);
const SRGB_TO_XYZ = [
  [0.4123907992659595, 0.357584339383878, 0.1804807884018343],
  [0.21263900587151036, 0.7151686787677559, 0.07219231536073371],
  [0.01933081871559185, 0.11919477979462599, 0.9505321522496606],
];
const XYZ_TO_P3 = [
  [2.493496911941425, -0.9313836179191239, -0.40271078445071684],
  [-0.8294889695615747, 1.7626640603183463, 0.023624685841943577],
  [0.03584583024378447, -0.07617238926804182, 0.9568845240076872],
];
const toLinearP3 = (linSrgb) => mul(XYZ_TO_P3, mul(SRGB_TO_XYZ, linSrgb));

// sRGB and Display P3 share the transfer curve.
const gamma = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const inGamut = (lin) => lin.every((x) => x >= -1e-5 && x <= 1 + 1e-5);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// CSS Color 4 style gamut mapping: keep lightness and hue, lower chroma until the colour
// fits, then clip the last rounding error. Per-channel clipping alone shifts the hue of the
// far-out colours (the amber primary in dark, the cyan series).
function oklchTo(space, L, C, H) {
  const lin = (c) => (space === "p3" ? toLinearP3 : (x) => x)(oklchToLinearSrgb(L, c, H));
  let mapped = false;
  let c = C;
  if (!inGamut(lin(C))) {
    mapped = true;
    let lo = 0, hi = C;
    while (hi - lo > 1e-5) {
      const mid = (lo + hi) / 2;
      if (inGamut(lin(mid))) lo = mid;
      else hi = mid;
    }
    c = lo;
  }
  return { rgb: lin(c).map((x) => gamma(clamp01(x))), mapped };
}

const num = (s) => (s.endsWith("%") ? parseFloat(s) / 100 : parseFloat(s));
const round = (x) => Math.round(x * 10000) / 10000;
const hex2 = (x) => Math.round(x * 255).toString(16).padStart(2, "0");

function color(name, decls) {
  const v = resolve(decls[name], decls).trim();
  const m = /^oklch\(\s*([\d.%]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.%]+))?\s*\)$/.exec(v);
  if (!m) throw new Error(`${name}: not a plain oklch() after resolving: ${v}`);
  const [L, C, H] = [num(m[1]), num(m[2]), num(m[3])];
  const srgb = oklchTo("srgb", L, C, H);
  const p3 = oklchTo("p3", L, C, H);
  const a = m[4] === undefined ? 1 : num(m[4]);
  return {
    // r/g/b/hex: sRGB, for a Figma file in the sRGB colour profile (the default).
    r: round(srgb.rgb[0]), g: round(srgb.rgb[1]), b: round(srgb.rgb[2]), a: round(a),
    hex: `#${srgb.rgb.map(hex2).join("")}${a < 1 ? hex2(a) : ""}`.toUpperCase(),
    // p3: the same colour in Display P3, what a Mac browser actually shows.
    p3: { r: round(p3.rgb[0]), g: round(p3.rgb[1]), b: round(p3.rgb[2]) },
    oklch: v,
    ...(srgb.mapped ? { outOfSrgb: true } : {}),
    ...(p3.mapped ? { outOfP3: true } : {}),
  };
}

// ---------------------------------------------------------------- the variable set

// Every token Tailwind exposes as a colour utility (--color-* in @theme inline), grouped for
// Figma. The Figma name is "group/leaf"; codeSyntax is always the real CSS token.
const cssColorTokens = Object.keys(themeInline)
  .filter((k) => k.startsWith("--color-"))
  .map((k) => k.slice("--color-".length));

const families = ["chart", "swatch", "syntax"];
function figmaName(token) {
  for (const f of families) if (token.startsWith(`${f}-`)) return `${f}/${token.slice(f.length + 1)}`;
  return `color/${token}`;
}

// The sidebar menu tones are not Tailwind utilities but the shell paints with them.
const menuTokens = Object.keys(light).filter((k) => /^--menu-(?!tone)/.test(k)).map((k) => k.slice(2));

// Colour-with-opacity utilities the components use (bg-destructive/10 and so on). In Figma a
// paint bound to a variable takes its opacity from the variable, so each one needs its own
// variable with the alpha baked in. Regenerate the list with:
//   grep -rhoE "(bg|text|border|ring)-[a-z0-9-]+/[0-9]+" src | sort -u
const alphaUses = [
  "muted/30", "muted/40", "muted/50", "muted/60",
  "muted-foreground/40", "muted-foreground/50",
  "primary/5", "primary/10", "primary/15", "primary/30", "primary/40", "primary/90",
  "destructive/10", "destructive/12", "destructive/15", "destructive/16", "destructive/30",
  "destructive/40", "destructive/80", "destructive/90",
  "success/10", "success/15", "success/40", "success/90",
  "warning/10", "warning/15", "warning/25", "warning/30", "warning/35", "warning/50",
  "border/50", "foreground/90", "background/40", "background/70", "background/80",
  ...["gray", "red", "orange", "yellow", "lime", "green", "teal", "cyan", "blue", "purple", "pink"]
    .map((c) => `swatch-${c}/12`),
];

const modes = { Light: light, Dark: dark };
const colors = {};
const clippedList = [];

// A token declared as exactly var(--other) in both modes is an alias in code, so it becomes
// a Figma alias too (--sidebar is var(--card)): change the target and the alias follows.
const aliasTarget = (token) => {
  const targets = Object.values(modes).map((d) => /^var\((--[\w-]+)\)$/.exec(d[`--${token}`] ?? "")?.[1]);
  return targets[0] && targets.every((t) => t === targets[0]) ? targets[0].slice(2) : null;
};

function add(figma, token, code, alpha) {
  const entry = { token: `--${token}`, codeSyntax: code, values: {} };
  const target = alpha === undefined ? aliasTarget(token) : null;
  if (target) entry.aliasOf = figmaName(target);
  for (const [mode, decls] of Object.entries(modes)) {
    const c = color(`--${token}`, decls);
    if (alpha !== undefined) {
      c.a = round(c.a * alpha);
      c.hex = c.hex.slice(0, 7) + hex2(c.a).toUpperCase();
    }
    if (c.outOfSrgb) clippedList.push(`${figma} (${mode}${c.outOfP3 ? ", also out of P3" : ""})`);
    entry.values[mode] = c;
  }
  colors[figma] = entry;
}

for (const t of cssColorTokens) add(figmaName(t), t, `var(--${t})`);
for (const t of menuTokens) add(`menu/${t.slice("menu-".length)}`, t, `var(--${t})`);
// Classes with a dark: override pick a different token per mode. One variable each, named
// after where they are used.
const perMode = [
  // StatusBadge tone=warning and Alert variant=warning: text-warning-foreground dark:text-warning
  { figma: "derived/warning-text", Light: "warning-foreground", Dark: "warning",
    code: "text-warning-foreground dark:text-warning" },
];
for (const p of perMode) {
  const values = {};
  for (const [mode, decls] of Object.entries(modes)) values[mode] = color(`--${p[mode]}`, decls);
  colors[p.figma] = { token: null, codeSyntax: p.code, values, aliases: { Light: p.Light, Dark: p.Dark } };
}

// Not a CSS token: the dialog and sheet backdrop is bg-black/50 in both themes.
{
  const black = { r: 0, g: 0, b: 0, a: 0.5, hex: "#00000080", p3: { r: 0, g: 0, b: 0 }, oklch: "oklch(0 0 0 / 0.5)" };
  colors["color/overlay"] = { token: null, codeSyntax: "bg-black/50", values: { Light: black, Dark: black } };
}

// The sidebar paints a group with bg-(--sidebar-tone)/12, /14 and /22 (sidebar.tsx), where
// --sidebar-tone is one of the menu tones.
for (const t of menuTokens) for (const pct of [12, 14, 22]) alphaUses.push(`${t}/${pct}`);

for (const u of alphaUses) {
  const [t, pct] = u.split("/");
  // Tailwind v4 emits exactly this for bg-<token>/<pct>.
  add(`alpha/${t}-${pct}`, t, `color-mix(in oklab, var(--${t}) ${pct}%, transparent)`, pct / 100);
}

// ---------------------------------------------------------------- sizes and type

const rem = 16;
const radiusBase = parseFloat(light["--radius"]) * rem; // 0.25rem -> 4
const radius = {};
for (const [k, v] of Object.entries(themeInline).filter(([k]) => k.startsWith("--radius-"))) {
  const m = /calc\(var\(--radius\) ([+-]) (\d+)px\)|var\(--radius\)/.exec(v);
  if (!m) throw new Error(`radius ${k}: ${v}`);
  const px = m[1] ? radiusBase + (m[1] === "+" ? 1 : -1) * Number(m[2]) : radiusBase;
  radius[`radius/${k.slice("--radius-".length)}`] = { px: Math.max(0, px), codeSyntax: `var(${k})` };
}
radius["radius/full"] = { px: 9999, codeSyntax: "9999px" };

// Tailwind v4 spacing: one 4px step, utilities are multiples of it.
const spacing = {};
for (const n of [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24]) {
  spacing[`space/${String(n).replace(".", "_")}`] = { px: n * 4, codeSyntax: `calc(var(--spacing) * ${n})` };
}

const text = {};
for (const [k, v] of Object.entries(themeInline)) {
  const m = /^--text-([a-z0-9]+)$/.exec(k);
  if (!m) continue;
  const size = parseFloat(/calc\(([\d.]+)rem/.exec(v)[1]) * rem;
  const lh = parseFloat(/calc\(([\d.]+)rem/.exec(themeInline[`${k}--line-height`])[1]) * rem;
  text[m[1]] = { fontSize: size, lineHeight: lh, utility: `text-${m[1]}` };
}

// ui2 does not override Tailwind v4's shadow scale, so these are Tailwind's defaults:
// [x, y, blur, spread, alpha of black].
const shadows = {
  "2xs": [[0, 1, 0, 0, 0.05]],
  xs: [[0, 1, 2, 0, 0.05]],
  sm: [[0, 1, 3, 0, 0.1], [0, 1, 2, -1, 0.1]],
  md: [[0, 4, 6, -1, 0.1], [0, 2, 4, -2, 0.1]],
  lg: [[0, 10, 15, -3, 0.1], [0, 4, 6, -4, 0.1]],
  xl: [[0, 20, 25, -5, 0.1], [0, 8, 10, -6, 0.1]],
  "2xl": [[0, 25, 50, -12, 0.25]],
};

const family = (decl) => /"([^"]+?)(?: Variable)?"/.exec(decl)[1];
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

const out = {
  generatedBy: "scripts/figma-tokens.mjs",
  source: "src/styles/tokens.css",
  sha256,
  ui2Version: pkg.version,
  palette: "trivis",
  modes: Object.keys(modes),
  fonts: { sans: family(light["--font-sans"]), mono: family(light["--font-mono"]) },
  colors,
  radius,
  spacing,
  text,
  shadows,
};

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "tokens.json"), JSON.stringify(out, null, 2) + "\n");
console.log(
  `figma/tokens.json: ${Object.keys(colors).length} colours x ${out.modes.length} modes, ` +
    `${Object.keys(radius).length} radii, ${Object.keys(spacing).length} spacing steps, ` +
    `${Object.keys(text).length} text sizes (ui2 ${pkg.version}).`,
);
if (clippedList.length) {
  console.log(`${clippedList.length} values are outside sRGB and were gamut-mapped (P3 values kept):`);
  console.log(`  ${clippedList.join(", ")}`);
}

#!/usr/bin/env node
// Writes figma/icons.json: every Lucide icon the product imports, as SVG, for the Figma
// library's icon components. Scans ui2 itself, trf-app-shell and every front* app next to
// it in the workspace, and takes the shapes from ui2's own lucide-react.
//
//   node scripts/figma-icons.mjs

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// A task worktree sits at trf-ui2/.claude/worktrees/<name>; the workspace is above trf-ui2.
const workspace = resolve(root, root.includes("/.claude/worktrees/") ? "../../../.." : "..");
const lucideDir = [join(root, "node_modules/lucide-react"), join(workspace, "trf-ui2/node_modules/lucide-react")]
  .find((d) => existsSync(d));
if (!lucideDir) throw new Error("lucide-react not installed in trf-ui2: run npm install there");
const lucideVersion = JSON.parse(readFileSync(join(lucideDir, "package.json"), "utf8")).version;
const esm = join(lucideDir, "dist/esm");

// Export name -> icon file, from lucide-react's own barrel.
const exportsMap = new Map();
for (const line of readFileSync(join(esm, "lucide-react.mjs"), "utf8").split("\n")) {
  const m = /^export \{ (.+) \} from '\.\/icons\/([\w-]+)\.mjs';$/.exec(line);
  if (!m) continue;
  for (const part of m[1].split(",")) {
    const name = /default as (\w+)/.exec(part)?.[1];
    if (name) exportsMap.set(name, m[2]);
  }
}

const sourceRoots = [join(root, "src"), join(workspace, "trf-app-shell/src")];
for (const d of readdirSync(workspace)) {
  if (d.startsWith("front") && existsSync(join(workspace, d, "src"))) sourceRoots.push(join(workspace, d, "src"));
}

function* walk(dir) {
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e.startsWith(".")) continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(tsx?|jsx?)$/.test(e)) yield p;
  }
}

const used = new Map(); // export name -> set of repos
for (const r of sourceRoots) {
  const repo = r.split("/").at(-2);
  for (const file of walk(r)) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/import\s*(?:type\s*)?\{([^}]+)\}\s*from\s*["']lucide-react["']/g)) {
      for (let n of m[1].split(",")) {
        n = n.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
        if (!n || !exportsMap.has(n)) continue;
        if (!used.has(n)) used.set(n, new Set());
        used.get(n).add(repo);
      }
    }
  }
}
used.set("Circle", used.get("Circle") ?? new Set(["trf-app-shell"])); // the shell's fallback icon

// One icon per file: aliases (Edit and SquarePen) collapse onto the canonical PascalCase name.
const pascal = (kebab) => kebab.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const icons = new Map();
for (const [name, repos] of used) {
  const file = exportsMap.get(name);
  const canonical = pascal(file);
  const entry = icons.get(canonical) ?? { name: canonical, file, aliases: new Set(), repos: new Set() };
  if (name !== canonical) entry.aliases.add(name);
  repos.forEach((x) => entry.repos.add(x));
  icons.set(canonical, entry);
}

const attr = (k) => k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
function svgFor(file) {
  const src = readFileSync(join(esm, "icons", `${file}.mjs`), "utf8");
  const arr = /const __iconNode = (\[[\s\S]*?\]);\n/.exec(src)[1];
  const nodes = new Function(`return ${arr}`)(); // our own node_modules, a plain literal
  const body = nodes
    .map(([tag, a]) => `<${tag} ${Object.entries(a).filter(([k]) => k !== "key").map(([k, v]) => `${attr(k)}="${v}"`).join(" ")}/>`)
    .join("");
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>"
  );
}

const out = {
  generatedBy: "scripts/figma-icons.mjs",
  lucideVersion,
  scanned: sourceRoots.map((r) => r.slice(workspace.length + 1)),
  icons: [...icons.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((e) => ({ name: e.name, aliases: [...e.aliases].sort(), usedIn: [...e.repos].sort(), svg: svgFor(e.file) })),
};

mkdirSync(join(root, "figma"), { recursive: true });
writeFileSync(join(root, "figma/icons.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`figma/icons.json: ${out.icons.length} icons from ${sourceRoots.length} source trees (lucide-react ${lucideVersion}).`);

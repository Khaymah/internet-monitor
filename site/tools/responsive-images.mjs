import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = join(SITE, "..");
const WIDTHS = [640, 960, 1280, 1920];
const ICONS = [
  ["icon-32.png", 32],
  ["icon-64.png", 64],
  ["icon-192.png", 192],
  ["apple-touch-icon.png", 180],
  ["icon-512.png", 512],
];

function convert(args) {
  const run = Bun.spawnSync(["convert", ...args]);
  if (run.exitCode !== 0) throw new Error(`convert ${args.join(" ")}: ${run.stderr.toString()}`);
}

function shots() {
  const store = join(ROOT, "docs", "store");
  for (const lang of readdirSync(store)) {
    const dir = join(store, lang);
    if (!statSync(dir).isDirectory()) continue;
    const out = join(SITE, "assets", "shots", lang);
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".png"))) {
      const name = file.replace(/\.png$/, "");
      for (const w of WIDTHS) {
        convert([join(dir, file), "-resize", `${w}x`, "-quality", "78", "-define", "webp:method=6", join(out, `${name}-${w}.webp`)]);
      }
    }
  }
}

function icons() {
  const source = join(ROOT, "internal", "assets", "favicon.png");
  const out = join(SITE, "assets", "icons");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const [file, size] of ICONS) {
    convert([source, "-resize", `${size}x${size}`, "-strip", "-define", "png:compression-level=9", "-colors", "256", join(out, file)]);
  }
  convert([source, "-define", "icon:auto-resize=48,32,16", join(out, "favicon.ico")]);
}

if (!existsSync(join(ROOT, "docs", "store"))) throw new Error("docs/store is missing");
shots();
icons();
console.log("responsive images and icons written to site/assets/shots and site/assets/icons");

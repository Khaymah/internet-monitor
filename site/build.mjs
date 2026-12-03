import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadApp } from "./lib/app.mjs";
import { appCss } from "./lib/app-css.mjs";
import { createContent } from "./lib/content.mjs";
import { loadHelp } from "./lib/help.mjs";
import { renderExtras, renderPages, urlOfKey } from "./lib/build-pages.mjs";
import { indexNowFiles } from "./lib/indexnow.mjs";
import { contentHash, loadPrevious, resolveLastmod } from "./lib/lastmod.mjs";
import { resolveTours } from "./lib/page-tours.mjs";
import { loadReleases } from "./lib/releases.mjs";
import { pageDates } from "./lib/seo.mjs";
import { llmsFull, llmsTxt, robots, sitemap } from "./lib/seo-files.mjs";
import { rootPage } from "./lib/root-page.mjs";
import { shape, write } from "./lib/util.mjs";

const SITE_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = join(SITE_DIR, "..");
const OUT = join(SITE_DIR, "dist");
const LANGS = ["en", "ar", "fr", "tr", "ur"];
const REPO = process.env.SITE_REPO || "Khaymah/internet-monitor";
const BASE = `/${(process.env.SITE_BASE ?? "/internet-monitor/").replace(/^\/+|\/+$/g, "")}/`.replace(/^\/\/$/, "/");
const ORIGIN = (process.env.SITE_ORIGIN || "https://khaymah.github.io").replace(/\/+$/, "");

const content = createContent(ROOT);

function loadLocales() {
  const dicts = {};
  for (const lang of LANGS) dicts[lang] = JSON.parse(readFileSync(join(SITE_DIR, "locales", `${lang}.json`), "utf8"));
  const reference = shape(dicts.en);
  for (const lang of LANGS) {
    if (shape(dicts[lang]) !== reference) {
      throw new Error(`site/locales/${lang}.json does not have the same keys, order and list lengths as en.json`);
    }
  }
  return dicts;
}

function hash(text) {
  return createHash("sha256").update(text).digest("hex").slice(0, 10);
}

function fontCss() {
  const sources = [join(SITE_DIR, "node_modules", "@fontsource"), join(ROOT, "web", "node_modules", "@fontsource")];
  const dir = sources.find((d) => existsSync(join(d, "poppins")));
  if (!dir) {
    console.warn("fonts: @fontsource packages not installed, run `bun install` in site/. Using system fonts.");
    return "";
  }
  const wanted = [
    ["poppins", ["400", "500", "600"], /-(latin|latin-ext)-\d+-normal \*\//],
    ["ibm-plex-sans-arabic", ["400", "500", "600"], /-arabic-\d+-normal \*\//],
  ];
  let css = "";
  for (const [pkg, weights, subset] of wanted) {
    for (const w of weights) {
      const blocks = readFileSync(join(dir, pkg, `${w}.css`), "utf8").split(/(?=\/\* )/);
      for (const block of blocks.filter((b) => subset.test(b.split("\n")[0]))) {
        const file = block.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1];
        copyFileSync(join(dir, pkg, "files", file), join(OUT, "assets", "fonts", file));
        css += `${block
          .replace(/src:[^;]+;/, `src: url(fonts/${file}) format("woff2");`)
          .trim()}\n`;
      }
    }
  }
  return css;
}

function copyAssets() {
  mkdirSync(join(OUT, "assets", "fonts"), { recursive: true });
  copyFileSync(join(ROOT, "internal", "assets", "favicon.png"), join(OUT, "assets", "favicon.png"));
  cpSync(join(SITE_DIR, "assets", "og"), join(OUT, "assets", "og"), { recursive: true });
  cpSync(join(SITE_DIR, "assets", "icons"), join(OUT, "assets", "icons"), { recursive: true });
  cpSync(join(SITE_DIR, "assets", "guide"), join(OUT, "assets", "guide"), {
    recursive: true,
    filter: (src) => !src.endsWith(".json"),
  });
  const tokens = readFileSync(join(ROOT, "web", "src", "styles", "tokens.css"), "utf8");
  const app = appCss(join(ROOT, "web", "src", "styles", "app.css"));
  const own = ["site.css", "app-pages.css", "footer.css", "pages.css", "nav.css", "content.css", "download.css", "guide.css", "tours.css", "help.css"].map((f) =>
    readFileSync(join(SITE_DIR, "assets", f), "utf8"),
  );
  const css = [fontCss(), tokens, app, ...own].join("\n");
  write(join(OUT, "assets", "site.css"), css);
  const scripts = {};
  for (const f of ["site.js", "changelog.js"]) {
    const js = readFileSync(join(SITE_DIR, "assets", f), "utf8");
    write(join(OUT, "assets", f), js);
    scripts[f] = hash(js);
  }
  const shotLangs = new Set(LANGS.map((l) => content.screenshots(l).lang));
  for (const l of shotLangs) {
    for (const f of content.screenshots(l).files) {
      mkdirSync(join(OUT, "assets", "shots", l), { recursive: true });
      copyFileSync(join(ROOT, "docs", "store", l, f), join(OUT, "assets", "shots", l, f));
    }
    cpSync(join(SITE_DIR, "assets", "shots", l), join(OUT, "assets", "shots", l), { recursive: true });
  }
  const tours = content.tours(LANGS);
  for (const tour of tours) {
    const dir = join(OUT, "tutorial", tour.id);
    mkdirSync(dir, { recursive: true });
    for (const tr of tour.tracks) copyFileSync(tr.file, join(dir, `${tr.lang}.vtt`));
    if (tour.poster) copyFileSync(tour.poster, join(dir, "poster.jpg"));
    if (tour.file) {
      mkdirSync(join(OUT, "videos"), { recursive: true });
      copyFileSync(tour.file, join(OUT, "videos", `${tour.id}.mp4`));
    }
  }
  return { css: hash(css), js: scripts["site.js"], scripts, tours };
}

const EXPLICIT = new Set(["help", "privacy", "terms"]);

async function main() {
  const dicts = loadLocales();
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const meta = Object.fromEntries(LANGS.map((l) => [l, content.meta(l)]));
  const offline = process.env.SITE_OFFLINE === "1";
  const releases = await loadReleases(REPO, { token: process.env.GITHUB_TOKEN, offline });
  const appData = await loadApp(ROOT, SITE_DIR);
  const assets = copyAssets();
  const site = {
    base: BASE,
    origin: ORIGIN,
    langs: LANGS,
    meta,
    repoUrl: `https://github.com/${REPO}`,
    year: new Date().getUTCFullYear(),
    hash: { css: assets.css, js: assets.js, ...assets.scripts },
  };
  const tours = resolveTours(site, assets.tours);
  const help = loadHelp(ROOT);
  const fallback = { ...pageDates(ROOT, releases, appData, tours), help: help.updated };
  const env = { content, dicts, site, releases, tours, appData, help };
  const first = renderPages(env, (_, key) => fallback[key]);
  const rootHtml = rootPage(site, dicts);
  const entries = [
    ...first.map((p) => ({
      url: p.url,
      hash: contentHash(p.html),
      explicit: p.explicit ?? (EXPLICIT.has(p.key) ? fallback[p.key] : null),
      fallback: fallback[p.key.startsWith("article:") ? "help" : p.key],
    })),
    { url: site.base, hash: contentHash(rootHtml), explicit: null, fallback: fallback.home },
  ];
  const today = new Date().toISOString().slice(0, 10);
  const previous = await loadPrevious(site, offline);
  const { manifest, changed } = resolveLastmod({ entries, previous, today });
  const pages = renderPages(env, (lang, key) => manifest[urlOfKey(site, lang, key)]?.lastmod ?? fallback[key]);
  for (const p of pages) write(join(OUT, p.file), p.html);
  const enDates = Object.fromEntries(Object.keys(fallback).map((k) => [k, manifest[urlOfKey(site, "en", k)]?.lastmod ?? fallback[k]]));
  const { enCtx, files } = renderExtras(env, enDates);
  for (const [file, html] of Object.entries(files)) write(join(OUT, file), html);
  const lastmod = (url) => manifest[url].lastmod;
  const indexNow = indexNowFiles(site, changed);
  write(join(OUT, "index.html"), rootHtml);
  write(join(OUT, "sitemap.xml"), sitemap(site, lastmod, help, tours));
  write(join(OUT, "robots.txt"), robots(site));
  write(join(OUT, "llms.txt"), llmsTxt(enCtx));
  write(join(OUT, "llms-full.txt"), llmsFull(enCtx));
  write(join(OUT, "lastmod.json"), `${JSON.stringify(manifest, null, 1)}\n`);
  write(join(OUT, indexNow.keyFile), indexNow.key);
  write(join(SITE_DIR, "indexnow.json"), `${JSON.stringify(indexNow.payload)}\n`);
  write(join(OUT, ".nojekyll"), "");
  const rel = releases.ok
    ? `stable ${releases.stable?.tag ?? "none"}, preview ${releases.preview?.tag ?? "none"}`
    : "release data unavailable, using fallback links";
  const dating = previous ? `${changed.length} changed since the last deploy` : "no previous lastmod.json, using git dates";
  console.log(
    `site: ${pages.length} pages in ${LANGS.length} languages → ${OUT} (${rel}; ${dating}; videos: ${tours.filter((t) => t.video).length}, subtitles: ${tours.reduce((n, t) => n + t.tracks.length, 0)})`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const IMG_BUDGET = 150 * 1024;
const OG_BUDGET = 300 * 1024;
const ICON_BUDGET = 20 * 1024;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
}

function sizeOf(dist, base, url) {
  const path = url.replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0];
  if (!path.startsWith(base)) return null;
  const file = join(dist, path.slice(base.length));
  return existsSync(file) && statSync(file).isFile() ? statSync(file).size : null;
}

function imageUrls(html) {
  const urls = [];
  for (const img of html.matchAll(/<img\b[^>]*>/g)) {
    const src = img[0].match(/\ssrc="([^"]+)"/)?.[1];
    if (src) urls.push(src);
    for (const part of (img[0].match(/\ssrcset="([^"]+)"/)?.[1] ?? "").split(",")) {
      const u = part.trim().split(/\s+/)[0];
      if (u) urls.push(u);
    }
  }
  return urls;
}

function titlesAndDescriptions(files, dist, problems) {
  const titles = new Map();
  const descriptions = new Map();
  for (const f of files) {
    const html = readFileSync(f, "utf8");
    const where = relative(dist, f);
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    if (title) titles.set(title, [...(titles.get(title) ?? []), where]);
    if (desc) descriptions.set(desc, [...(descriptions.get(desc) ?? []), where]);
  }
  for (const [title, pages] of titles) if (pages.length > 1) problems.push(`duplicate <title> "${title}" on ${pages.join(", ")}`);
  for (const [desc, pages] of descriptions) if (pages.length > 1) problems.push(`duplicate description "${desc.slice(0, 60)}..." on ${pages.join(", ")}`);
}

function lcpImages(files, dist, base, problems) {
  for (const f of files) {
    const where = relative(dist, f);
    if (!/^[a-z]{2}\/index\.html$/.test(where)) continue;
    const html = readFileSync(f, "utf8");
    const preload = html.match(/<link rel="preload" as="image"[^>]*>/)?.[0];
    if (!preload) {
      problems.push(`${where}: the hero image is not preloaded`);
      continue;
    }
    if (!/fetchpriority="high"/.test(preload) || !/imagesrcset="/.test(preload) || !/imagesizes="/.test(preload)) {
      problems.push(`${where}: the image preload needs fetchpriority, imagesrcset and imagesizes`);
    }
    const hero = html.match(/<img\b[^>]*fetchpriority="high"[^>]*>/)?.[0];
    if (!hero) {
      problems.push(`${where}: no <img fetchpriority="high"> for the hero`);
      continue;
    }
    const set = (tag, name) => tag.match(new RegExp(`${name}="([^"]+)"`))?.[1];
    if (set(preload, "imagesrcset") !== set(hero, "srcset")) problems.push(`${where}: the preload srcset differs from the hero srcset`);
    if (/loading="lazy"/.test(hero)) problems.push(`${where}: the hero image is lazy-loaded`);
    for (const part of (set(hero, "srcset") ?? "").split(",")) {
      const size = sizeOf(dist, base, part.trim().split(/\s+/)[0]);
      if (size === null) problems.push(`${where}: hero image missing: ${part.trim()}`);
      else if (size > IMG_BUDGET) problems.push(`${where}: hero image over ${IMG_BUDGET / 1024} KB: ${part.trim()} (${size} bytes)`);
    }
  }
}

function imageBudget(files, dist, base, problems) {
  const seen = new Set();
  for (const f of files) {
    const html = readFileSync(f, "utf8");
    const where = relative(dist, f);
    if (/assets\/favicon\.png/.test(html.replace(/<script type="application\/ld\+json">[^]*?<\/script>/g, ""))) {
      problems.push(`${where}: uses the 98 KB favicon.png, use assets/icons/`);
    }
    for (const url of imageUrls(html)) {
      if (seen.has(url)) continue;
      seen.add(url);
      const size = sizeOf(dist, base, url);
      if (size !== null && size > 2 * IMG_BUDGET) problems.push(`${where}: image over ${(2 * IMG_BUDGET) / 1024} KB: ${url} (${size} bytes)`);
    }
    for (const m of html.matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]*href="([^"]+)"/g)) {
      const size = sizeOf(dist, base, m[1]);
      if (size === null) problems.push(`${where}: icon missing: ${m[1]}`);
      else if (size > ICON_BUDGET) problems.push(`${where}: icon over ${ICON_BUDGET / 1024} KB: ${m[1]}`);
    }
  }
  const ogDir = join(dist, "assets", "og");
  if (existsSync(ogDir)) {
    for (const f of walk(ogDir)) if (statSync(f).size > OG_BUDGET) problems.push(`${relative(dist, f)}: share image over ${OG_BUDGET / 1024} KB`);
  }
}

function rootChooser(dist, problems) {
  const html = readFileSync(join(dist, "index.html"), "utf8");
  const replaces = html.match(/location\.replace/g) ?? [];
  if (replaces.length !== 1 || !/if\(pick\)location\.replace\(/.test(html)) problems.push("index.html: the root page may only redirect on a stored language choice");
  const head = html.slice(0, html.indexOf("</head>"));
  if (/navigator\.languages?/.test(head)) problems.push("index.html: the head script must not redirect by browser language");
}

function sitemapParity(files, dist, base, problems) {
  const file = join(dist, "sitemap.xml");
  if (!existsSync(file)) return;
  const xml = readFileSync(file, "utf8");
  const listed = new Map([...xml.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [new URL(m[1]).pathname, m[2]]));
  const built = new Set(
    files.map((f) => relative(dist, f)).filter((w) => w !== "404.html").map((w) => `${base}${w.replace(/index\.html$/, "")}`),
  );
  for (const p of built) if (!listed.has(p)) problems.push(`sitemap.xml: ${p} is built but not listed`);
  for (const p of listed.keys()) if (!built.has(p)) problems.push(`sitemap.xml: ${p} is listed but not built`);
  const manifestFile = join(dist, "lastmod.json");
  if (!existsSync(manifestFile)) {
    problems.push("lastmod.json is missing");
    return;
  }
  const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
  const today = new Date().toISOString().slice(0, 10);
  for (const [p, date] of listed) {
    if (manifest[p]?.lastmod !== date) problems.push(`sitemap.xml: lastmod of ${p} differs from lastmod.json`);
    if (date > today) problems.push(`sitemap.xml: lastmod of ${p} is in the future`);
  }
}

function indexNow(dist, problems) {
  const keyFile = readdirSync(dist).find((f) => /^[A-Za-z0-9-]{8,128}\.txt$/.test(f) && !["robots.txt", "llms.txt", "llms-full.txt"].includes(f));
  if (!keyFile) {
    problems.push("IndexNow: no key file at the site root");
    return;
  }
  if (readFileSync(join(dist, keyFile), "utf8").trim() !== keyFile.replace(/\.txt$/, "")) problems.push(`IndexNow: ${keyFile} does not contain its own key`);
}

export function checkSite(dist, files, base) {
  const problems = [];
  titlesAndDescriptions(files, dist, problems);
  lcpImages(files, dist, base, problems);
  imageBudget(files, dist, base, problems);
  rootChooser(dist, problems);
  sitemapParity(files, dist, base, problems);
  indexNow(dist, problems);
  return problems;
}

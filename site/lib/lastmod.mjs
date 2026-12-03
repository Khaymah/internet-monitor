import { createHash } from "node:crypto";

const VOLATILE = [/<p class="legal-updated">[^]*?<\/p>/g, /<p class="hero-meta">[^]*?<\/p>/g, /<p class="page-meta">[^]*?<\/p>/g];

export function contentHash(html) {
  const start = html.indexOf("<main");
  const end = html.lastIndexOf("</main>");
  let part = start >= 0 && end > start ? html.slice(start, end) : html.slice(html.indexOf("<body"));
  for (const re of VOLATILE) part = part.replace(re, "");
  return createHash("sha256").update(part).digest("hex").slice(0, 12);
}

export async function loadPrevious(site, offline) {
  if (offline || process.env.SITE_LASTMOD === "off") return null;
  const url = process.env.SITE_LASTMOD_URL || `${site.origin}${site.base}lastmod.json`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data = await res.json();
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

export function resolveLastmod({ entries, previous, today }) {
  const manifest = {};
  const changed = [];
  for (const e of entries) {
    const old = previous?.[e.url];
    const same = old && old.hash === e.hash;
    if (!same) changed.push(e.url);
    let lastmod;
    if (e.explicit) lastmod = e.explicit;
    else if (!previous) lastmod = e.fallback;
    else lastmod = same ? old.lastmod : today;
    manifest[e.url] = { hash: e.hash, lastmod };
  }
  return { manifest, changed };
}

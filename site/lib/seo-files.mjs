import { helpFullText, helpHref } from "./help.mjs";
import { HELP_LANGS, pageLangs, PAGES, pageUrl } from "./layout.mjs";
import { watchHref } from "./page-tours.mjs";
import { OS_LIST } from "./seo.mjs";

const CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
];

export function sitemap(site, lastmod, help, tours = []) {
  const loc = (path) => `${site.origin}${path}`;
  const entry = (path, alternates) => `<url><loc>${loc(path)}</loc><lastmod>${lastmod(path)}</lastmod>${alternates}</url>`;
  const alts = (paths, xdefault) =>
    Object.entries(paths)
      .map(([l, p]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${loc(p)}"/>`)
      .join("") + `<xhtml:link rel="alternate" hreflang="x-default" href="${loc(xdefault)}"/>`;
  const pages = PAGES.flatMap((p) => {
    const paths = Object.fromEntries(pageLangs(site, p.id).map((l) => [l, pageUrl(site.base, l, p.id)]));
    const xdefault = p.id === "home" ? site.base : paths.en;
    return Object.values(paths).map((path) => entry(path, alts(paths, xdefault)));
  });
  const articles = help.slugs.flatMap((slug) => {
    const paths = Object.fromEntries(HELP_LANGS.map((l) => [l, helpHref(site, l, slug)]));
    return Object.values(paths).map((path) => entry(path, alts(paths, paths.en)));
  });
  const watch = tours
    .filter((t) => t.video)
    .flatMap((t) => {
      const paths = Object.fromEntries(site.langs.map((l) => [l, watchHref(site, l, t.id)]));
      return Object.values(paths).map((path) => entry(path, alts(paths, paths.en)));
    });
  const root = `<url><loc>${loc(site.base)}</loc><lastmod>${lastmod(site.base)}</lastmod></url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[root, ...pages, ...articles, ...watch].join("\n")}
</urlset>
`;
}

export function robots(site) {
  const named = CRAWLERS.map((bot) => `User-agent: ${bot}\nAllow: /`).join("\n\n");
  return `${named}\n\nUser-agent: *\nAllow: /\n\nSitemap: ${site.origin}${site.base}sitemap.xml\n`;
}

function plain(text) {
  return String(text)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1");
}

function link(ctx, id) {
  return `${ctx.site.origin}${ctx.url(id)}`;
}

export function llmsTxt(ctx) {
  const pages = PAGES.map((p) => `- [${ctx.navLabel(p.id)}](${link(ctx, p.id)}): ${ctx.t(`${p.id}.description`)}`).join("\n");
  const langs = ctx.site.langs
    .filter((l) => l !== "en")
    .map((l) => `- [${ctx.site.meta[l].name}](${ctx.site.origin}${ctx.site.base}${l}/)`)
    .join("\n");
  const help = ctx.help
    .articles("en")
    .map((a) => `- [${a.h1}](${ctx.site.origin}${helpHref(ctx.site, "en", a.slug)}): ${a.description}`)
    .join("\n");
  const arabic = ctx.help
    .articles("ar")
    .map((a) => `- [${a.h1}](${ctx.site.origin}${helpHref(ctx.site, "ar", a.slug)}): ${a.description}`)
    .join("\n");
  return `# Internet Monitor

> ${plain(ctx.t("home.description"))}

${plain(ctx.t("home.hero_sub"))} It runs on ${OS_LIST}, needs no account, keeps its data on the user's computer, and is free for personal and commercial use under the Elastic License 2.0. Made by Khaymah (developer: Sabry Dawood).

## Pages

${pages}

## Help articles

${help}

## بالعربي / Arabic help articles

${arabic}

## Other languages

${langs}

## More

- [Full text for language models](${ctx.site.origin}${ctx.site.base}llms-full.txt)
- [Source code and releases](${ctx.site.repoUrl})
- [Sitemap](${ctx.site.origin}${ctx.site.base}sitemap.xml)
`;
}

export function llmsFull(ctx) {
  const a = ctx.appx;
  const lines = [`# Internet Monitor`, "", `> ${plain(ctx.t("home.description"))}`, "", `Website: ${link(ctx, "home")}`, `Source code: ${ctx.site.repoUrl}`];
  const stable = ctx.releases.stable;
  if (stable) lines.push(`Latest version: ${stable.tag} (${stable.date.slice(0, 10)})`);
  lines.push(
    "",
    "## Who makes it",
    "",
    `Internet Monitor (also written "Internet Monitor by Khaymah") is made by Khaymah (https://github.com/Khaymah). The developer is Sabry Dawood (https://github.com/sabrydawood). It is free for personal and commercial use under the Elastic License 2.0, runs on ${OS_LIST}, and keeps its data on the user's computer.`,
  );
  lines.push("", "## What it does", "", plain(ctx.t("home.hero_sub")), "");
  for (const b of ctx.raw("home.benefits")) lines.push(`- **${b.title}**: ${plain(b.body)}`);
  lines.push("", `## ${ctx.t("home.promise_title")}`, "", plain(ctx.t("home.promise_sub")), "");
  for (const p of ctx.raw("home.promise")) lines.push(`- ${plain(p)}`);
  lines.push("", "## Download and install", "", `${ctx.raw("seo.answer.download")} Download page: ${link(ctx, "download")}`, "");
  for (const os of ["windows", "mac", "linux", "pi"]) {
    lines.push(`### ${ctx.t(`download.os.${os}`)} (${ctx.t(`download.os_sub.${os}`)})`, "");
    ctx.raw(`download.steps.${os}`).forEach((s, i) => {
      const fixed = s.replace(/with the big button above\.?/, `from the download page (${link(ctx, "download")}).`).replace(/ above\.?$/, ` (see ${link(ctx, "download")}).`);
      lines.push(`${i + 1}. ${plain(fixed)}`);
    });
    lines.push("");
  }
  lines.push(`## ${ctx.t("guide.h1")}`, "", plain(ctx.t("guide.intro")), "");
  ctx.raw("guide.steps").forEach((s, i) => lines.push(`${i + 1}. **${s.title}**: ${plain(s.body)}`));
  lines.push("", `### ${ctx.t("guide.tip_title")}`, "");
  for (const tip of ctx.raw("guide.tips")) lines.push(`- ${plain(tip)}`);
  lines.push("", `## ${ctx.t("help.h1")}`, "", `${plain(ctx.t("help.intro"))} Help index: ${link(ctx, "help")} (also in Arabic: ${ctx.site.origin}${helpHref(ctx.site, "ar")})`, "");
  for (const article of ctx.help.articles("en")) lines.push(helpFullText(ctx.site, article));
  lines.push("", `## ${a.t("faq_title")}`, "");
  for (const section of a.data.faq) {
    lines.push(`### ${a.t(section.title)}`, "");
    for (const item of section.items) lines.push(`**${a.t(item.q)}**`, "", plain(a.t(item.a)), "");
  }
  const privacy = a.data.legal.PRIVACY;
  lines.push(`## ${a.t("privacy_title")}`, "", `${a.t(privacy.intro)} (${a.t("legal_updated", { date: privacy.updated })})`, "");
  for (const s of privacy.sections) {
    lines.push(`### ${a.t(s.title)}`, "");
    for (const p of s.body) lines.push(a.t(p), "");
    for (const li of s.list ?? []) lines.push(`- ${a.t(li)}`);
    if (s.list) lines.push("");
  }
  lines.push(`Full policy: ${link(ctx, "privacy")}`, "", "## Contact", "");
  for (const c of a.data.contact.CHANNELS) lines.push(`- ${a.t(c.name)}: ${c.href.replace(/^mailto:/, "")} (${a.t(c.best)})`);
  lines.push("");
  return lines.join("\n");
}

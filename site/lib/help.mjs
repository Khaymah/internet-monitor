import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { HELP_LANGS, helpLang, pageUrl } from "./layout.mjs";

const AUTHOR_URL = "https://github.com/sabrydawood";
import { icon } from "./icons.mjs";
import { markdown } from "./markdown.mjs";
import { person, plain } from "./seo.mjs";
import { esc, inline } from "./util.mjs";

const FAQ_HEADING = { ar: "أسئلة سريعة", en: "Quick questions" };
const FIELDS = ["order", "title", "h1", "description", "keywords", "summary", "published", "updated"];
const UNVERIFIED = /\[\s*(?:VERIFY|تحقّق|تحقق)/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function splitFaq(body, lang, where) {
  const lines = body.split("\n");
  const start = lines.findIndex((l) => l.trim() === `## ${FAQ_HEADING[lang]}`);
  if (start < 0) throw new Error(`${where}: no "${FAQ_HEADING[lang]}" section`);
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  if (end < 0) end = lines.length;
  const items = [];
  for (const line of lines.slice(start + 1, end)) {
    const q = line.match(/^### (.+)$/);
    if (q) items.push({ q: q[1].trim(), a: [] });
    else if (items.length) items[items.length - 1].a.push(line);
  }
  const faq = items.map((i) => ({ q: i.q, a: i.a.join("\n").trim() }));
  if (faq.length < 3 || faq.some((f) => !f.a)) throw new Error(`${where}: the FAQ needs at least 3 answered questions`);
  return {
    faqTitle: FAQ_HEADING[lang],
    faq,
    before: lines.slice(0, start).join("\n").trim(),
    after: lines.slice(end).join("\n").trim(),
  };
}

function parseArticle(file, lang, slug, ogFile) {
  const where = `site/content/help/${lang}/${slug}.md`;
  const text = readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
  if (UNVERIFIED.test(text)) throw new Error(`${where}: contains an unverified [VERIFY] / [تحقّق] marker`);
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${where}: no frontmatter`);
  const fm = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    fm[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const f of FIELDS) if (!fm[f]) throw new Error(`${where}: frontmatter field "${f}" is missing`);
  if (!DATE.test(fm.published) || !DATE.test(fm.updated)) throw new Error(`${where}: published/updated must be YYYY-MM-DD`);
  const [quick, ...rest] = m[2].trim().split(/\n\s*\n/);
  if (!quick.startsWith("**")) throw new Error(`${where}: the first paragraph must be the quick answer`);
  return {
    slug,
    lang,
    order: Number(fm.order),
    title: fm.title,
    h1: fm.h1,
    description: fm.description,
    keywords: fm.keywords.split(",").map((k) => k.trim()).filter(Boolean),
    summary: fm.summary,
    published: fm.published,
    updated: fm.updated,
    quick,
    og: existsSync(ogFile),
    ...splitFaq(rest.join("\n\n"), lang, where),
  };
}

export function loadHelp(root) {
  const dir = join(root, "site", "content", "help");
  const byLang = {};
  for (const lang of HELP_LANGS) {
    const files = readdirSync(join(dir, lang)).filter((f) => f.endsWith(".md"));
    byLang[lang] = files
      .map((f) => {
        const slug = f.replace(/\.md$/, "");
        return parseArticle(join(dir, lang, f), lang, slug, join(root, "site", "assets", "og", "help", lang, `${slug}.png`));
      })
      .sort((a, b) => a.order - b.order);
  }
  const reference = byLang.en.map((a) => a.slug).join(",");
  for (const lang of HELP_LANGS) {
    if (byLang[lang].map((a) => a.slug).join(",") !== reference) {
      throw new Error(`site/content/help/${lang} does not have the same articles, in the same order, as en`);
    }
  }
  const slugs = byLang.en.map((a) => a.slug);
  const updated = HELP_LANGS.flatMap((l) => byLang[l].map((a) => a.updated)).sort().pop();
  return { byLang, slugs, updated, articles: (lang) => byLang[lang] ?? [] };
}

export function helpHref(site, lang, slug) {
  return `${pageUrl(site.base, lang, "help")}${slug ? `${slug}/` : ""}`;
}

export function helpNote(ctx, page) {
  const { site, lang } = ctx;
  const to = helpLang(lang);
  const attrs = to === lang ? "" : ` hreflang="${to}" lang="${to}"`;
  return `<p class="help-note">${ctx.appx.svg(ctx.appx.lucide.CircleHelp, 18)}<span>${ctx.e(`${page}.help_note`)}</span><a class="text-link" href="${helpHref(site, to)}"${attrs}>${ctx.e(`${page}.help_cta`)}${icon("arrow", { size: 16, cls: "flip-rtl" })}</a></p>`;
}

export function helpHrefs(site, slug) {
  return Object.fromEntries(HELP_LANGS.map((l) => [l, helpHref(site, l, slug)]));
}

function linker(site) {
  const prefix = site.base.replace(/\/$/, "");
  return (href) => (href.startsWith("/") ? `${prefix}${href}` : href);
}

export function hero(ctx, { crumbs = "", eyebrow = "", title, lead = "", extra = "" }) {
  return `<section class="page-hero">
<div class="wrap app-page">
<header class="doc-hero">
${crumbs}${eyebrow ? `<p class="doc-eyebrow">${eyebrow}</p>` : ""}<h1>${title}</h1>
${lead ? `<p class="secondary">${lead}</p>` : ""}
${extra}
</header>
</div>
</section>`;
}

export function renderHelpIndex(ctx) {
  const { site, lang } = ctx;
  const items = ctx.help
    .articles(lang)
    .map(
      (a) => `<li class="card help-card">
<h2><a href="${helpHref(site, lang, a.slug)}">${esc(a.h1)}</a></h2>
<p>${esc(a.summary)}</p>
<a class="text-link" href="${helpHref(site, lang, a.slug)}" aria-label="${esc(ctx.t("help.read"))}: ${esc(a.h1)}">${esc(ctx.t("help.read"))}</a>
</li>`,
    )
    .join("\n");
  const body = `${hero(ctx, { eyebrow: ctx.e("help.eyebrow"), title: ctx.e("help.h1"), lead: ctx.e("help.intro") })}
<div class="wrap page-body narrow">
<ul class="help-list">
${items}
</ul>
<p class="center"><a class="btn btn-aurora btn-lg" href="${pageUrl(site.base, lang, "download")}">${ctx.e("help.cta")}</a></p>
</div>`;
  return {
    title: ctx.t("help.title"),
    description: ctx.t("help.description"),
    body,
    seo: indexSeo(ctx),
  };
}

function indexSeo(ctx) {
  const { site, lang } = ctx;
  const url = (path) => site.origin + path;
  const list = `${url(helpHref(site, lang))}#list`;
  const entries = ctx.help.articles(lang);
  return {
    hrefs: helpHrefs(site),
    updated: ctx.help.updated,
    keywords: [...ctx.raw("help.keywords"), ...ctx.raw("seo.keywords")].slice(0, 15).join(", "),
    page: { mainEntity: { "@id": list } },
    graph: [
      {
        "@type": "ItemList",
        "@id": list,
        name: ctx.t("help.h1"),
        numberOfItems: entries.length,
        itemListElement: entries.map((a, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: a.h1,
          item: url(helpHref(site, lang, a.slug)),
        })),
      },
    ],
  };
}

function faqHtml(article, link) {
  const items = article.faq
    .map(
      (f) => `<article class="card help-q">
<h3>${inline(f.q)}</h3>
<div class="md">${markdown(f.a, { baseLevel: 2, link })}</div>
</article>`,
    )
    .join("\n");
  return `<section class="help-faq" aria-labelledby="help-faq-h">
<h2 id="help-faq-h">${esc(article.faqTitle)}</h2>
${items}
</section>`;
}

function crumbsHtml(ctx, article) {
  const { site, lang } = ctx;
  return `<nav class="help-crumbs" aria-label="${ctx.e("help.breadcrumb")}"><ol>
<li><a href="${pageUrl(site.base, lang, "home")}">${ctx.e("nav.home")}</a></li>
<li><a href="${helpHref(site, lang)}">${ctx.e("nav.help")}</a></li>
<li aria-current="page">${esc(article.title)}</li>
</ol></nav>`;
}

function moreHtml(ctx, article) {
  const { site, lang } = ctx;
  const others = ctx.help
    .articles(lang)
    .filter((a) => a.slug !== article.slug)
    .map((a) => `<li><a href="${helpHref(site, lang, a.slug)}">${esc(a.h1)}</a></li>`)
    .join("");
  return `<nav class="card help-more" aria-labelledby="help-more-h">
<h2 id="help-more-h">${ctx.e("help.more")}</h2>
<ul class="link-list">${others}</ul>
<p><a class="text-link" href="${helpHref(site, lang)}">${ctx.e("help.all")}</a></p>
</nav>`;
}

function bylineHtml(ctx) {
  const name = `<a href="${AUTHOR_URL}" rel="author noopener">${ctx.e("help.author_name")}</a>`;
  return `<p class="help-byline"><span>${ctx.t("help.byline", { name })}</span><span class="help-bio">${ctx.e("help.author_bio")}</span></p>`;
}

function datesHtml(ctx, article) {
  const stamp = (text, iso) => `<time datetime="${iso}">${esc(text)}</time>`;
  const updated = stamp(ctx.appx.t("legal_updated", { date: ctx.appx.fmt.date(article.updated) }), article.updated);
  const published =
    article.published === article.updated ? "" : `${stamp(ctx.t("help.published", { date: ctx.appx.fmt.date(article.published) }), article.published)} · `;
  return `<p class="legal-updated">${published}${updated}</p>`;
}

export function ogImage(site, lang, article) {
  return article.og ? `${site.base}assets/og/help/${lang}/${article.slug}.png` : `${site.base}assets/og/${lang}.png`;
}

export function renderHelpArticle(ctx, article) {
  const { site, lang } = ctx;
  const link = linker(site);
  const md = (src) => (src ? `<div class="md help-body">${markdown(src, { baseLevel: 2, link })}</div>` : "");
  const body = `${hero(ctx, {
    crumbs: crumbsHtml(ctx, article),
    title: esc(article.h1),
    extra: `<p class="page-answer help-quick">${inline(article.quick, link)}</p>\n${bylineHtml(ctx)}\n${datesHtml(ctx, article)}`,
  })}
<article class="wrap page-body narrow help-article">
${md(article.before)}
${faqHtml(article, link)}
${md(article.after)}
<p class="center"><a class="btn btn-aurora btn-lg" href="${pageUrl(site.base, lang, "download")}">${ctx.e("help.cta_free")}</a></p>
${moreHtml(ctx, article)}
</article>`;
  return { title: article.title, description: article.description, body, image: ogImage(site, lang, article), seo: articleSeo(ctx, article) };
}

function articleSeo(ctx, article) {
  const { site, lang } = ctx;
  const base = site.origin + site.base;
  const path = helpHref(site, lang, article.slug);
  const url = site.origin + path;
  return {
    hrefs: helpHrefs(site, article.slug),
    ogType: "article",
    pageType: "WebPage",
    published: article.published,
    updated: article.updated,
    keywords: [...article.keywords, ...ctx.raw("seo.keywords")].slice(0, 15).join(", "),
    breadcrumb: [
      { name: ctx.t("nav.help"), href: helpHref(site, lang) },
      { name: article.title, href: path },
    ],
    graph: [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: article.h1,
        description: article.description,
        inLanguage: lang,
        datePublished: article.published,
        dateModified: article.updated,
        keywords: article.keywords.join(", "),
        mainEntityOfPage: { "@id": `${url}#webpage` },
        image: site.origin + ogImage(site, lang, article),
        author: person(site),
        publisher: { "@id": `${base}#org` },
        isPartOf: { "@id": `${base}${lang}/#website` },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        name: article.title,
        url,
        inLanguage: lang,
        mainEntity: article.faq.map((f) => ({
          "@type": "Question",
          name: plain(f.q),
          acceptedAnswer: { "@type": "Answer", text: plain(f.a) },
        })),
      },
    ],
  };
}

export function helpFullText(site, article) {
  const prefix = site.origin + site.base.replace(/\/$/, "");
  const shift = (md) => md.replace(/^(#{1,5}) /gm, "$1# ");
  const absolute = (md) => md.replace(/\]\((\/[^)\s]*)\)/g, (_, p) => `](${prefix}${p})`);
  const faq = article.faq.map((f) => `**${plain(f.q)}**\n\n${plain(f.a)}`).join("\n\n");
  return [
    `### ${article.h1}`,
    "",
    `${site.origin}${helpHref(site, "en", article.slug)}`,
    "",
    plain(article.quick),
    "",
    absolute(shift(shift(article.before))).trim(),
    "",
    `#### ${article.faqTitle}`,
    "",
    faq,
    "",
    absolute(shift(shift(article.after))).trim(),
    "",
  ].join("\n");
}

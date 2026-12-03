import { appFormat } from "./app.mjs";
import { changelogFeed, helpFeed } from "./feeds.mjs";
import { helpHref, renderHelpArticle, renderHelpIndex } from "./help.mjs";
import { hasPage, HELP_LANGS, navLabel, PAGES, pageUrl, shell } from "./layout.mjs";
import { renderAbout, renderContact, renderFaq, renderPrivacy, renderSupport, renderTerms } from "./page-app.mjs";
import { renderChangelog } from "./page-changelog.mjs";
import { renderDownload } from "./page-download.mjs";
import { renderGuide, renderNotFound } from "./page-docs.mjs";
import { renderHome } from "./page-home.mjs";
import { renderTutorial, watchHref } from "./page-tours.mjs";
import { renderWatch } from "./page-watch.mjs";
import { withIntro } from "./seo.mjs";
import { esc, fill, formatDate, formatSize, inline, lookup } from "./util.mjs";

const RENDER = {
  home: renderHome,
  download: renderDownload,
  guide: renderGuide,
  tutorial: renderTutorial,
  faq: renderFaq,
  help: renderHelpIndex,
  privacy: renderPrivacy,
  changelog: renderChangelog,
  about: renderAbout,
  contact: renderContact,
  support: renderSupport,
  terms: renderTerms,
};

export function makeCtx(env, lang, extra) {
  const { content, dicts, site, releases, tours, appData } = env;
  const dict = dicts[lang];
  const intl = site.meta[lang].intl;
  const t = (key, vars) => {
    const value = lookup(dict, key);
    if (typeof value !== "string") throw new Error(`missing string ${key} in ${lang}.json`);
    return fill(value, vars);
  };
  const ctx = {
    lang,
    site,
    releases,
    tours: tours.map((tour) => ({ ...tour, text: content.tourText(lang, tour.id) })),
    t,
    e: (key, vars) => esc(t(key, vars)),
    md: (key, vars) => inline(t(key, vars)),
    inline: (text) => inline(text),
    raw: (key) => lookup(dict, key),
    date: (iso) => formatDate(intl, iso),
    size: (bytes) => formatSize(intl, bytes),
    shots: content.screenshots(lang),
    app: { releaseNotes: content.releaseNotes() },
    appx: {
      data: appData,
      lucide: appData.lucide,
      svg: appData.svg,
      repoUrl: appData.repoUrl,
      t: appData.translator(lang),
      en: appData.translator("en"),
      fmt: appFormat(intl),
      href: (id, anchor) => `${pageUrl(site.base, lang, id)}${anchor ? `#${anchor}` : ""}`,
    },
    url: (id) => pageUrl(site.base, lang, id),
    ...extra,
  };
  ctx.navLabel = (id) => navLabel(ctx, id);
  return ctx;
}

export function urlOfKey(site, lang, key) {
  return key.startsWith("watch:") ? watchHref(site, lang, key.slice(6)) : pageUrl(site.base, lang, key);
}

function datesFor(env, lang, dateFor) {
  const keys = [...PAGES.map((p) => p.id), ...env.tours.map((t) => `watch:${t.id}`)];
  return Object.fromEntries(keys.map((k) => [k, dateFor(lang, k)]));
}

function ogImage(ctx) {
  return `${ctx.site.base}assets/og/${ctx.lang}.png`;
}

export function renderPages(env, dateFor) {
  const { site, dicts, help, tours } = env;
  const out = [];
  const add = (url, key, html, explicit = null) => out.push({ url, key, html, explicit, file: `${url.slice(site.base.length)}index.html` });
  for (const lang of site.langs) {
    const ctx = makeCtx(env, lang, { dates: datesFor(env, lang, dateFor), help });
    for (const page of PAGES) {
      if (!hasPage(site, lang, page.id)) continue;
      const rendered = RENDER[page.id](ctx);
      rendered.body = withIntro(ctx, page.id, rendered.body);
      add(pageUrl(site.base, lang, page.id), page.id, shell(ctx, { pageId: page.id, image: ogImage(ctx), ...rendered }));
    }
    for (const tour of ctx.tours.filter((t) => t.video)) {
      const rendered = renderWatch(ctx, tour);
      add(watchHref(site, lang, tour.id), `watch:${tour.id}`, shell(ctx, { pageId: "tutorial", image: ogImage(ctx), ...rendered }));
    }
    if (HELP_LANGS.includes(lang)) {
      for (const article of help.articles(lang)) {
        const rendered = renderHelpArticle(ctx, article);
        add(helpHref(site, lang, article.slug), `article:${article.slug}`, shell(ctx, { pageId: "help", image: ogImage(ctx), ...rendered }), article.updated);
      }
    }
  }
  return out;
}

export function renderExtras(env, dates) {
  const { site, dicts } = env;
  const enCtx = makeCtx(env, "en", { dates, help: env.help });
  const files = {};
  const notFound = renderNotFound(enCtx);
  files["404.html"] = shell(enCtx, { pageId: "notfound", image: ogImage(enCtx), notFound: true, ...notFound });
  for (const lang of HELP_LANGS) {
    const ctx = makeCtx(env, lang, { dates, help: env.help });
    files[`${lang}/help/feed.xml`] = helpFeed(ctx);
  }
  files["en/whats-new/feed.xml"] = changelogFeed(enCtx);
  return { enCtx, files, site, dicts };
}

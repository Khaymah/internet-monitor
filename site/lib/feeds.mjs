import { helpHref } from "./help.mjs";
import { pageUrl } from "./layout.mjs";
import { esc } from "./util.mjs";

function atom({ id, title, lang, self, home, updated, entries }) {
  const items = entries
    .map(
      (e) => `<entry>
<id>${esc(e.link)}</id>
<title>${esc(e.title)}</title>
<link href="${esc(e.link)}"/>
<updated>${e.updated}T00:00:00Z</updated>${e.summary ? `\n<summary>${esc(e.summary)}</summary>` : ""}
</entry>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">
<id>${esc(id)}</id>
<title>${esc(title)}</title>
<link rel="self" type="application/atom+xml" href="${esc(self)}"/>
<link rel="alternate" type="text/html" href="${esc(home)}"/>
<updated>${updated}T00:00:00Z</updated>
<author><name>Khaymah</name></author>
${items}
</feed>
`;
}

export function helpFeed(ctx) {
  const { site, lang } = ctx;
  const origin = site.origin;
  const articles = [...ctx.help.articles(lang)].sort((a, b) => b.updated.localeCompare(a.updated) || a.order - b.order);
  return atom({
    id: `${origin}${helpHref(site, lang)}`,
    title: `${ctx.t("site.brand_full")}: ${ctx.t("help.h1")}`,
    lang,
    self: `${origin}${helpHref(site, lang)}feed.xml`,
    home: `${origin}${helpHref(site, lang)}`,
    updated: ctx.help.updated,
    entries: articles.map((a) => ({ link: origin + helpHref(site, lang, a.slug), title: a.h1, updated: a.updated, summary: a.summary })),
  });
}

export function changelogFeed(ctx) {
  const { site } = ctx;
  const a = ctx.appx;
  const home = site.origin + pageUrl(site.base, ctx.lang, "changelog");
  const releases = a.data.releases.filter((r) => r.date && r.version);
  return atom({
    id: home,
    title: `${ctx.t("site.brand_full")}: ${ctx.t("nav.changelog")}`,
    lang: ctx.lang,
    self: `${home}feed.xml`,
    home,
    updated: releases.map((r) => r.date).sort().pop() ?? ctx.dates.changelog,
    entries: releases.map((r) => ({
      link: `${home}#release-${r.id.replace(/\./g, "-")}`,
      title: `v${r.version}: ${a.t(r.title)}`,
      updated: r.date,
    })),
  });
}

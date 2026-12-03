import { helpNote } from "./help.mjs";
import { icon } from "./icons.mjs";
import { pageUrl } from "./layout.mjs";
import { hero } from "./page-docs.mjs";
import { esc } from "./util.mjs";

export function watchHref(site, lang, id) {
  return `${site.base}${lang}/tutorial/${id}/`;
}

export function watchHrefs(site, id) {
  return Object.fromEntries(site.langs.map((l) => [l, watchHref(site, l, id)]));
}

export function resolveTours(site, tours) {
  return tours.map((tour) => ({
    ...tour,
    video: tour.file
      ? { path: `${site.base}videos/${tour.id}.mp4`, url: `${site.origin}${site.base}videos/${tour.id}.mp4`, bytes: tour.bytes }
      : null,
  }));
}

export function clock(intl, seconds) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = new Intl.NumberFormat(intl).format(Math.floor(total / 60));
  const rest = new Intl.NumberFormat(intl, { minimumIntegerDigits: 2 }).format(total % 60);
  return `${minutes}:${rest}`;
}

function tourCard(ctx, tour) {
  const { site, lang } = ctx;
  const intl = site.meta[lang].intl;
  const title = esc(tour.text.title);
  const length = tour.seconds > 0 ? `<span class="tour-time">${clock(intl, tour.seconds)}</span>` : "";
  if (!tour.video) {
    return `<article class="card edge tour" id="${tour.id}">
<div class="tour-head"><h2>${title}</h2>${length}</div>
<p>${esc(tour.text.desc)}</p>
<div class="tour-soon">
<span class="well">${icon("play", { size: 22 })}</span>
<strong>${ctx.e("tutorial.soon_title")}</strong>
<span>${ctx.e("tutorial.soon_body")}</span>
</div>
</article>`;
  }
  const href = watchHref(site, lang, tour.id);
  const thumb = tour.poster
    ? `<a class="tour-thumb" href="${href}" tabindex="-1" aria-hidden="true"><img src="${site.base}tutorial/${tour.id}/poster.jpg" alt="" width="960" height="540" loading="lazy" decoding="async">${icon("play", { size: 28 })}</a>`
    : "";
  return `<article class="card edge tour" id="${tour.id}">
${thumb}
<div class="tour-head"><h2><a href="${href}">${title}</a></h2>${length}</div>
<p>${esc(tour.text.desc)}</p>
<p><a class="text-link" href="${href}">${icon("play", { size: 16 })}${ctx.e("tutorial.watch_cta")}<span class="sr-only">: ${title}</span></a></p>
</article>`;
}

export function renderTutorial(ctx) {
  const { site, lang, tours } = ctx;
  const withTracks = tours.find((t) => t.tracks.length);
  const langs = withTracks ? withTracks.tracks.map((tr) => site.meta[tr.lang].name) : [];
  const subtitles = langs.length
    ? ctx.e("tutorial.subtitles", {
        langs: new Intl.ListFormat(site.meta[lang].intl, { type: "conjunction" }).format(langs),
      })
    : ctx.e("tutorial.no_subtitles");
  const body = `${hero(ctx.e("tutorial.h1"), ctx.e("tutorial.intro"), `<p class="hint">${subtitles}</p>`)}
<div class="wrap page-body">
<div class="tour-grid">
${tours.map((tour) => tourCard(ctx, tour)).join("\n")}
</div>
<p class="center"><a class="btn btn-aurora btn-lg" href="${pageUrl(site.base, lang, "guide")}">${icon("book", { size: 18 })}${ctx.e("tutorial.next")}</a></p>
${helpNote(ctx, "tutorial")}
</div>`;
  return { title: ctx.t("tutorial.title"), description: ctx.t("tutorial.description"), body };
}

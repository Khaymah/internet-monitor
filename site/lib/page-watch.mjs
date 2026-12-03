import { readFileSync } from "node:fs";
import { icon } from "./icons.mjs";
import { pageUrl } from "./layout.mjs";
import { hero as helpHero } from "./help.mjs";
import { clock, watchHref, watchHrefs } from "./page-tours.mjs";
import { videoObject } from "./seo.mjs";
import { esc } from "./util.mjs";

const CUES_PER_PARAGRAPH = 6;

export function transcript(track) {
  const cues = readFileSync(track.file, "utf8")
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.split("\n").filter((l) => l && !/-->/.test(l) && !/^\d+$/.test(l) && !/^(WEBVTT|NOTE)/.test(l)))
    .map((lines) => lines.join(" ").replace(/<[^>]+>/g, "").trim())
    .filter(Boolean);
  const paragraphs = [];
  for (let i = 0; i < cues.length; i += CUES_PER_PARAGRAPH) paragraphs.push(cues.slice(i, i + CUES_PER_PARAGRAPH).join(" "));
  return paragraphs;
}

function transcriptHtml(ctx, tour) {
  const track = tour.tracks.find((t) => t.lang === ctx.lang) ?? tour.tracks.find((t) => t.lang === "en");
  if (!track) return "";
  const paragraphs = transcript(track).map((p) => `<p>${esc(p)}</p>`).join("\n");
  return `<section class="card edge watch-transcript" aria-labelledby="transcript-h">
<h2 id="transcript-h">${ctx.e("tutorial.transcript")}</h2>
${paragraphs}
</section>`;
}

function crumbs(ctx, tour) {
  const { site, lang } = ctx;
  return `<nav class="help-crumbs" aria-label="${ctx.e("help.breadcrumb")}"><ol>
<li><a href="${pageUrl(site.base, lang, "home")}">${ctx.e("nav.home")}</a></li>
<li><a href="${pageUrl(site.base, lang, "tutorial")}">${ctx.e("nav.tutorial")}</a></li>
<li aria-current="page">${esc(tour.text.title)}</li>
</ol></nav>`;
}

function player(ctx, tour) {
  const { site } = ctx;
  const tracks = tour.tracks
    .map(
      (tr) =>
        `<track kind="subtitles" src="${site.base}tutorial/${tour.id}/${tr.lang}.vtt" srclang="${tr.lang}" label="${esc(site.meta[tr.lang].name)}"${tr.lang === ctx.lang ? " default" : ""}>`,
    )
    .join("\n");
  const poster = tour.poster ? ` poster="${site.base}tutorial/${tour.id}/poster.jpg"` : "";
  return `<div class="video-frame">
<video controls preload="none" playsinline width="1920" height="1080"${poster} aria-label="${ctx.e("tutorial.video_label", { title: tour.text.title })}">
<source src="${tour.video.path}" type="video/mp4">
${tracks}
</video>
</div>
<p class="hint">${ctx.e("tutorial.subtitles", { langs: new Intl.ListFormat(site.meta[ctx.lang].intl, { type: "conjunction" }).format(tour.tracks.map((tr) => site.meta[tr.lang].name)) })}</p>
<p><a class="text-link" href="${tour.video.path}" download>${icon("download", { size: 16 })}${ctx.e("tutorial.download_video")}</a></p>`;
}

function others(ctx, current) {
  const { site, lang } = ctx;
  const items = ctx.tours
    .filter((t) => t.video && t.id !== current.id)
    .map((t) => `<li><a href="${watchHref(site, lang, t.id)}">${esc(t.text.title)}</a></li>`)
    .join("");
  return `<nav class="card help-more" aria-labelledby="watch-more-h">
<h2 id="watch-more-h"><a href="${pageUrl(site.base, lang, "tutorial")}">${ctx.e("tutorial.all")}</a></h2>
<ul class="link-list">${items}</ul>
</nav>`;
}

export function renderWatch(ctx, tour) {
  const { site, lang } = ctx;
  const intl = site.meta[lang].intl;
  const path = watchHref(site, lang, tour.id);
  const url = site.origin + path;
  const date = ctx.dates[`watch:${tour.id}`];
  const length = tour.seconds > 0 ? `<p class="hint"><span class="tour-time">${clock(intl, tour.seconds)}</span></p>` : "";
  const stamp = `<p class="legal-updated"><time datetime="${date}">${esc(ctx.appx.t("legal_updated", { date: ctx.appx.fmt.date(date) }))}</time></p>`;
  const body = `${helpHero(ctx, {
    crumbs: crumbs(ctx, tour),
    title: ctx.e("tutorial.watch_h1", { title: tour.text.title }),
    lead: esc(tour.text.desc),
    extra: `${length}\n${stamp}`,
  })}
<div class="wrap page-body narrow watch-page">
${player(ctx, tour)}
${transcriptHtml(ctx, tour)}
<p class="center"><a class="btn btn-aurora btn-lg" href="${pageUrl(site.base, lang, "guide")}">${icon("book", { size: 18 })}${ctx.e("tutorial.next")}</a></p>
${others(ctx, tour)}
</div>`;
  return {
    title: ctx.t("tutorial.watch_title", { title: tour.text.title }),
    description: tour.text.desc,
    body,
    seo: {
      hrefs: watchHrefs(site, tour.id),
      updated: date,
      pageType: "WebPage",
      breadcrumb: [
        { name: ctx.navLabel("tutorial"), href: pageUrl(site.base, lang, "tutorial") },
        { name: tour.text.title, href: path },
      ],
      graph: [videoObject(ctx, tour, url)],
    },
  };
}

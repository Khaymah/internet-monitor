import { hasPage, pageUrl, THEME_BOOT } from "./layout.mjs";
import { organization } from "./seo.mjs";
import { ROBOTS } from "./seo.mjs";
import { esc, verificationMeta } from "./util.mjs";

const STORE_KEY = "im.site.lang";

function redirectScript(site) {
  return `(function(){var langs="${site.langs.join(",")}".split(",");var pick=null;try{var s=localStorage.getItem("${STORE_KEY}");if(langs.indexOf(s)>=0)pick=s;}catch(e){}if(pick)location.replace("${site.base}"+pick+"/"+location.search+location.hash);})();`;
}

function chooserScript(site) {
  return `(function(){var cards=document.querySelectorAll(".root-lang");var list=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"en"];var pick=null;for(var i=0;i<list.length&&!pick;i++){var c=String(list[i]).toLowerCase().split("-")[0];if(document.querySelector('.root-lang[data-lang="'+c+'"]'))pick=c;}if(pick)document.querySelector('.root-lang[data-lang="'+pick+'"]').classList.add("is-suggested");document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest("a[data-lang]");if(!a)return;try{localStorage.setItem("${STORE_KEY}",a.getAttribute("data-lang"));}catch(e){}});})();`;
}

function card(site, dicts, l) {
  const d = dicts[l];
  const dir = site.meta[l].dir;
  const links = [
    `<a href="${pageUrl(site.base, l, "download")}" lang="${l}">${esc(d.nav.download)}</a>`,
    ...(hasPage(site, l, "help") ? [`<a href="${pageUrl(site.base, l, "help")}" lang="${l}">${esc(d.nav.help)}</a>`] : []),
  ].join("");
  return `<li class="card root-lang" data-lang="${l}" lang="${l}" dir="${dir}">
<a class="root-pick" href="${site.base}${l}/" hreflang="${l}" data-lang="${l}">${esc(site.meta[l].name)}<span>${esc(d.root.pick)}</span></a>
<p>${esc(d.home.title)}</p>
<p class="root-extra">${links}</p>
</li>`;
}

export function rootPage(site, dicts) {
  const en = dicts.en;
  const home = `${site.origin}${site.base}`;
  const cards = site.langs.map((l) => card(site, dicts, l)).join("");
  const alternates = site.langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${home}${l}/">`).join("\n");
  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      organization(site),
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        url: home,
        name: en.site.brand_full,
        alternateName: ["Internet Monitor", "مراقب الإنترنت", "مراقب الإنترنت من Khaymah"],
        inLanguage: site.langs,
        publisher: { "@id": `${home}#org` },
      },
    ],
  }).replace(/</g, "\\u003c");
  const image = `${home}assets/og/en.png`;
  const keywords = [...en.seo.page_keywords.home, ...en.seo.keywords].join(", ");
  return `<!doctype html>
<html lang="en" dir="ltr" class="no-js" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(en.root.title)}</title>
<meta name="description" content="${esc(en.root.description)}">
<meta name="keywords" content="${esc(keywords)}">
<meta name="robots" content="${ROBOTS}">
<meta name="author" content="Khaymah">
<meta name="application-name" content="${esc(en.site.brand_full)}">
<link rel="canonical" href="${home}">
${alternates}
<link rel="alternate" hreflang="x-default" href="${home}">
${verificationMeta()}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(en.site.brand_full)}">
<meta property="og:title" content="${esc(en.root.title)}">
<meta property="og:description" content="${esc(en.root.description)}">
<meta property="og:url" content="${home}">
<meta property="og:locale" content="en_GB">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(en.seo.og_alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(en.root.title)}">
<meta name="twitter:description" content="${esc(en.root.description)}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${esc(en.seo.og_alt)}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#0c1015">
<link rel="icon" type="image/png" sizes="32x32" href="${site.base}assets/icons/icon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="${site.base}assets/icons/icon-192.png">
<link rel="shortcut icon" href="${site.base}assets/icons/favicon.ico">
<link rel="apple-touch-icon" sizes="180x180" href="${site.base}assets/icons/apple-touch-icon.png">
<link rel="alternate" type="text/plain" title="llms.txt" href="${home}llms.txt">
<link rel="stylesheet" href="${site.base}assets/site.css?v=${site.hash.css}">
<script>${THEME_BOOT}${redirectScript(site)}</script>
<script type="application/ld+json">${ld}</script>
</head>
<body class="root-page">
<main class="wrap root-main">
<img src="${site.base}assets/icons/icon-64.png" alt="${esc(en.site.logo_alt)}" width="72" height="72">
<h1 class="aurora-text">${esc(en.site.brand_full)}</h1>
<p class="lead">${esc(en.home.hero_sub)}</p>
<h2 class="sr-only">${esc(en.root.pick)}</h2>
<ul class="root-langs">${cards}</ul>
</main>
<script>${chooserScript(site)}</script>
</body>
</html>
`;
}

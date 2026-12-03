export const SHOT_WIDTHS = [640, 960, 1280, 1920];

export const HERO_SIZES = "(max-width: 1180px) 100vw, 1180px";
export const GALLERY_SIZES = "(max-width: 900px) 100vw, 380px";

export function shotSet(site, shotLang, file) {
  const name = file.replace(/\.png$/, "");
  const at = (w) => `${site.base}assets/shots/${shotLang}/${name}-${w}.webp`;
  return {
    src: at(1280),
    srcset: SHOT_WIDTHS.map((w) => `${at(w)} ${w}w`).join(", "),
  };
}

export const INDEXNOW_FALLBACK_KEY = "f1504b58f45d8deb055f32192196677a";

export function indexNowKey(env = process.env) {
  const key = String(env.INDEXNOW_KEY || INDEXNOW_FALLBACK_KEY).trim();
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) throw new Error("INDEXNOW_KEY must be 8 to 128 letters, digits or dashes");
  return key;
}

export function indexNowFiles(site, changedUrls) {
  const key = indexNowKey();
  const keyLocation = `${site.origin}${site.base}${key}.txt`;
  const payload = {
    host: new URL(site.origin).host,
    key,
    keyLocation,
    urlList: changedUrls.map((u) => site.origin + u),
  };
  return { key, keyFile: `${key}.txt`, payload };
}

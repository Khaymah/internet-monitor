import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = fileURLToPath(new URL("./dist/", import.meta.url));
const BASE = `/${(process.env.SITE_BASE ?? "/internet-monitor/").replace(/^\/+|\/+$/g, "")}/`.replace(/^\/\/$/, "/");
const PORT = Number(process.env.PORT || 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".vtt": "text/vtt; charset=utf-8",
  ".mp4": "video/mp4",
  ".jpg": "image/jpeg",
  ".json": "application/json",
  ".ico": "image/x-icon",
};

export function resolve(urlPath) {
  const path = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  if (!path.startsWith(BASE)) return null;
  const rel = normalize(path.slice(BASE.length)).replace(/^(\.\.[/\\])+/, "");
  let file = join(DIST, rel);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  return existsSync(file) ? file : null;
}

if (process.argv[1]?.endsWith("serve.mjs")) {
  createServer((req, res) => {
    if (req.url === "/") {
      res.writeHead(302, { Location: BASE }).end();
      return;
    }
    const file = resolve(req.url);
    if (!file) {
      res.writeHead(404, { "Content-Type": TYPES[".html"] }).end(readFileSync(join(DIST, "404.html")));
      return;
    }
    const type = TYPES[extname(file)] ?? "application/octet-stream";
    const body = readFileSync(file);
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
    if (range) {
      const start = range[1] ? Number(range[1]) : 0;
      const end = range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
      res
        .writeHead(206, { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Range": `bytes ${start}-${end}/${body.length}`, "Content-Length": end - start + 1 })
        .end(body.subarray(start, end + 1));
      return;
    }
    res.writeHead(200, { "Content-Type": type, "Accept-Ranges": "bytes" }).end(body);
  }).listen(PORT, () => console.log(`serving site/dist at http://localhost:${PORT}${BASE}`));
}

// Static preview server only (equivalent to Live Server).
// Zero dependencies, no backend logic, no API routes — Utilix runs 100% in the browser.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const BLOCKED_PREFIXES = [
  "/server.js",
  "/package.json",
  "/package-lock.json",
  "/bun.lock",
  "/node_modules",
  "/scripts",
  "/.github",
  "/vercel.json",
];

function isBlocked(urlPath) {
  const segments = urlPath.split("/");
  if (segments.some((s) => s.startsWith(".") && s.length > 0)) return true;
  return BLOCKED_PREFIXES.some(
    (prefix) => urlPath === prefix || urlPath.startsWith(prefix + "/")
  );
}

function sendFile(req, res, filePath, urlPath) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const headers = {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Content-Length": stat.size,
    };

    if (urlPath === "/robots.txt" || urlPath === "/sitemap.xml") {
      headers["Cache-Control"] = "public, max-age=3600";
      headers["X-Robots-Tag"] = "all";
    } else if (urlPath === "/sw.js" || urlPath === "/manifest.webmanifest") {
      headers["Cache-Control"] = "no-cache, must-revalidate";
    } else if (urlPath === "/" || urlPath === "/index.html" || ext === ".html") {
      headers["Cache-Control"] = "no-cache";
      if (urlPath === "/" || urlPath === "/index.html") {
        headers["X-Robots-Tag"] = "index, follow";
      }
    } else if (urlPath.startsWith("/assets/")) {
      headers["Cache-Control"] = "public, max-age=86400, stale-while-revalidate=604800";
    }

    res.writeHead(200, headers);
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method not allowed");
    return;
  }

  let urlPath = "/";
  try {
    const parsed = new URL(req.url || "/", `http://${HOST}:${PORT}`);
    urlPath = decodeURIComponent(parsed.pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad request");
    return;
  }

  if (isBlocked(urlPath)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  const normalized = path.normalize(urlPath === "/" ? "/index.html" : urlPath);
  const candidate = path.resolve(ROOT, "." + normalized);

  if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.stat(candidate, (err, stat) => {
    if (!err && stat.isFile()) {
      return sendFile(req, res, candidate, urlPath);
    }
    if (!err && stat.isDirectory()) {
      return sendFile(req, res, path.join(candidate, "index.html"), urlPath);
    }
    if (!path.extname(candidate)) {
      const htmlPath = candidate + ".html";
      if (fs.existsSync(htmlPath)) {
        return sendFile(req, res, htmlPath, urlPath);
      }
      return sendFile(req, res, path.join(ROOT, "index.html"), "/");
    }
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Utilix static preview listening at http://${HOST}:${PORT}`);
});

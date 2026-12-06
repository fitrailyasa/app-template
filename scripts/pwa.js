const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

function offlineEnabled(project) {
  return project.OFFLINE !== "false";
}

function offlineNote(project, escapeHtml, tag) {
  if (!offlineEnabled(project)) return "";
  const text = `When offline use is enabled, the browser keeps a copy of the pages and files needed to open ${escapeHtml(project.APP_NAME)} without a network connection. That copy stays on your device. We do not receive it.`;
  if (tag === "li") return `<li><strong>Offline copy.</strong> ${text}</li>`;
  return `<p>${text}</p>`;
}

function statusPage(title, heading, message, appName) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="robots" content="noindex, nofollow">
<style>html,body{margin:0;background:#fff;color:#1c1c1e;font:17px/1.5 system-ui,sans-serif}main{max-width:36rem;margin:0 auto;padding:3rem 1.25rem}a{color:#0b57d0}</style>
</head>
<body>
<main>
<h1>${heading}</h1>
<p>${message}</p>
<p><a href="/">${appName}</a></p>
</main>
</body>
</html>
`;
}

function bundleUrls(dist) {
  const dir = path.join(dist, "_expo", "static", "js", "web");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".js"))
    .map((name) => `/_expo/static/js/web/${name}`);
}

function serviceWorkerSource(cacheName, urls, aliases) {
  return `const CACHE = ${JSON.stringify(cacheName)};
const PRECACHE = ${JSON.stringify(urls)};
const ALIASES = ${JSON.stringify(aliases)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      await cache.addAll(PRECACHE);
      for (const [from, to] of ALIASES) {
        const stored = await cache.match(from);
        if (stored) await cache.put(to, stored.clone());
      }
      await self.skipWaiting();
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js" || url.pathname === "/register-sw.js") return;
  event.respondWith(fromNetwork(request, request.mode === "navigate"));
});

async function fromNetwork(request, navigation) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request);
    if (fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (navigation) {
      const offline = await caches.match("/offline.html");
      if (offline) return offline;
    }
    return new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
  }
}
`;
}

function writePwa(dist, project, options) {
  const enabled = offlineEnabled(project);
  const name = options.escapeHtml(project.APP_NAME);
  fs.writeFileSync(
    path.join(dist, "500.html"),
    statusPage(
      `Something went wrong — ${name}`,
      "Something went wrong",
      "The server could not complete this request. Wait a moment and try again.",
      name,
    ),
  );
  fs.writeFileSync(
    path.join(dist, "offline.html"),
    statusPage(
      `You are offline — ${name}`,
      "You are offline",
      "This page is not saved on this device yet. Reconnect and open it once, then it can load without a network.",
      name,
    ),
  );

  const manifestPath = path.join(dist, "manifest.webmanifest");
  if (!enabled) {
    if (fs.existsSync(manifestPath)) fs.unlinkSync(manifestPath);
    fs.writeFileSync(
      path.join(dist, "sw.js"),
      `self.addEventListener("install", () => self.skipWaiting());\nself.addEventListener("activate", (event) => {\n  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key)))).then(() => self.registration.unregister()));\n});\n`,
    );
    fs.writeFileSync(
      path.join(dist, "register-sw.js"),
      `(function(){if(!("serviceWorker" in navigator))return;window.addEventListener("load",function(){navigator.serviceWorker.getRegistrations().then(function(regs){regs.forEach(function(reg){reg.unregister();});});if(window.caches)caches.keys().then(function(keys){keys.forEach(function(key){caches.delete(key);});});});})();\n`,
    );
    return;
  }

  const urls = [
    ...new Set([
      "/",
      "/favicon.ico",
      "/icon.png",
      "/apple-touch-icon.png",
      "/offline.html",
      "/privacy-policy.html",
      "/terms-and-conditions.html",
      "/manifest.webmanifest",
      "/register-sw.js",
      ...bundleUrls(dist),
      ...(options.precache || []),
    ]),
  ];
  const cacheName = `${project.APP_SLUG}-${crypto.createHash("sha256").update(urls.join("|")).digest("hex").slice(0, 10)}`;
  const manifest = {
    name: project.APP_NAME,
    short_name: (project.APP_NAME.includes(" - ")
      ? project.APP_NAME.split(" - ")[0]
      : project.APP_NAME
    ).slice(0, 12),
    description: project.APP_DESCRIPTION,
    start_url: options.startPath || "/",
    scope: "/",
    display: "standalone",
    background_color: options.backgroundColor || "#ffffff",
    theme_color: options.themeColor || "#ffffff",
    lang: "en",
    icons: [
      { src: "/icon.png", sizes: "1024x1024", type: "image/png", purpose: "any" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  fs.writeFileSync(path.join(dist, "sw.js"), serviceWorkerSource(cacheName, urls, options.aliases || []));
  fs.writeFileSync(
    path.join(dist, "register-sw.js"),
    `(function(){if(!("serviceWorker" in navigator))return;window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){});});})();\n`,
  );
}

function pwaHead(project) {
  const manifest = offlineEnabled(project) ? `<link rel="manifest" href="/manifest.webmanifest">\n` : "";
  return `${manifest}<script src="/register-sw.js" defer></script>\n`;
}

function withPwa(html, project) {
  let next = html;
  if (offlineEnabled(project) && !next.includes('rel="manifest"')) {
    next = next.replace("</head>", `<link rel="manifest" href="/manifest.webmanifest">\n</head>`);
  }
  if (!next.includes('src="/register-sw.js"')) {
    next = next.replace("</body>", `<script src="/register-sw.js" defer></script>\n</body>`);
  }
  return next;
}

module.exports = { offlineEnabled, offlineNote, writePwa, pwaHead, withPwa };

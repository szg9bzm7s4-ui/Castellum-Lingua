/* Castellum Lingua · service hors ligne.
   - Page (index.html) et config.js : réseau d'abord, la dernière copie sert si l'on est hors ligne.
     La vérification « Nouvelle version disponible » (index.html?v=…) n'est jamais interceptée.
   - Fichiers versionnés (?v=…) : mémoire d'abord ; leur adresse change à chaque modification.
     Dès qu'une nouvelle page arrive, les anciennes versions de ces fichiers sont effacées.
   - Données, images, scènes, histoires, audio : servis depuis la mémoire, puis mis à jour en arrière-plan.
   - Rien n'est intercepté hors du site (compte, IA, voix en ligne passent toujours par le réseau).
   Au premier passage, tout ce que la page charge au démarrage est mis en mémoire : l'appli s'ouvre
   ensuite sans connexion, avec les leçons, histoires et sons déjà consultés. */
const SHELL = "cl-shell-v1", RT = "cl-runtime-v1";  /* changer ces noms vide toute la mémoire au prochain passage */

function localUrls(html) {
  const out = new Set(["./", "index.html", "config.js", "manifest.webmanifest"]);
  const re = /(?:src|href)="([^"#:]+)"/g; let m;
  while ((m = re.exec(html))) { const u = m[1]; if (!u.startsWith("//") && !u.startsWith("data")) out.add(u); }
  return [...out];
}
async function prune(html) {
  /* garde seulement les fichiers versionnés que la page actuelle utilise */
  const keep = new Set(localUrls(html).map(u => new URL(u, self.registration.scope).href));
  const c = await caches.open(RT);
  for (const req of await c.keys()) { const u = new URL(req.url); if (u.searchParams.has("v") && u.pathname.includes("/app/") && !keep.has(req.url)) await c.delete(req); }
}

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const res = await fetch("index.html", { cache: "reload" });
    if (!res.ok) return;
    const html = await res.clone().text();
    const shell = await caches.open(SHELL);
    await shell.put("index.html", res.clone()); await shell.put("./", res);
    const rt = await caches.open(RT);
    await Promise.all(localUrls(html).filter(u => u !== "./" && u !== "index.html").map(async u => {
      try { const r = await fetch(u, { cache: "no-cache" }); if (r.ok && r.status === 200) await rt.put(u, r); } catch (err) {}
    }));
  })());
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== SHELL && k !== RT) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function page(req) {
  const shell = await caches.open(SHELL);
  try {
    const res = await fetch(req, { cache: "no-cache" });
    if (res.ok) { const copy = res.clone(); shell.put("index.html", copy.clone()); copy.text().then(prune).catch(() => {}); }
    return res;
  } catch (err) {
    return (await shell.match("index.html")) || (await shell.match("./")) || Response.error();
  }
}
async function networkFirst(req) {
  const c = await caches.open(RT);
  try { const res = await fetch(req); if (res.ok && res.status === 200) c.put(req, res.clone()); return res; }
  catch (err) { return (await c.match(req)) || Response.error(); }
}
async function cacheFirst(req) {
  const c = await caches.open(RT);
  const hit = await c.match(req); if (hit) return hit;
  const res = await fetch(req); if (res.ok && res.status === 200) c.put(req, res.clone()); return res;
}
async function staleWhileRevalidate(req, e) {
  const c = await caches.open(RT);
  const hit = await c.match(req);
  const net = fetch(req).then(res => { if (res.ok && res.status === 200) c.put(req, res.clone()); return res; }).catch(() => null);
  if (hit) { e.waitUntil(net); return hit; }
  return (await net) || Response.error();
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  /* polices Google : gardées en mémoire pour que l'appli garde son allure hors ligne */
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") { e.respondWith(staleWhileRevalidate(req, e)); return; }
  if (url.origin !== self.location.origin) return;
  if (req.headers.has("range")) return;                       /* lecture audio partielle : réseau direct */
  const path = url.pathname, file = path.split("/").pop();
  if (file === "sw.js") return;
  if (req.mode === "navigate" || ((file === "" || file === "index.html") && !url.search)) { e.respondWith(page(req)); return; }
  if (file === "index.html") return;                          /* vérification de nouvelle version */
  if (file === "config.js") { e.respondWith(networkFirst(req)); return; }
  if (url.searchParams.has("v")) { e.respondWith(cacheFirst(req)); return; }
  e.respondWith(staleWhileRevalidate(req, e));
});

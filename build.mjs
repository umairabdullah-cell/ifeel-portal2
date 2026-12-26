// Builds one page per module (public/<module>/index.html) from the shared partials.
// Usage: node build.mjs      (no dependencies)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(root, "modules.config.json"), "utf8"));
const src = p => fs.readFileSync(path.join(root, "src", p), "utf8");
const out = path.join(root, "public");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

fs.mkdirSync(path.join(out, "assets"), { recursive: true });
fs.copyFileSync(path.join(root, "src/css/app.css"), path.join(out, "assets/app.css"));
fs.copyFileSync(path.join(root, "src/js/app.js"), path.join(out, "assets/app.js"));
fs.copyFileSync(path.join(root, "src/js/extras.js"), path.join(out, "assets/extras.js"));

const page = src("partials/page.html"), utilities = src("partials/utilities.html");
const badge = t => `<span class="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold">${esc(t)}</span>`;

for (const [key, m] of Object.entries(cfg.modules)) {
  const nav = m.tabs.map(t => src(`partials/nav/${t}.html`)).map(h => m.numbered ? h : h.replace(/<span>\d+\.\s*/, "<span>")).join("");
  let views = m.tabs.map(t => src(`partials/views/${t}.html`)).join("\n");
  for (const id of m.omit || []) {
    views = id === "coach-panel"
      ? views.replace(/<!--@coach-panel-->[\s\S]*?<!--@\/coach-panel-->/g, "")
      : views.replace(new RegExp(`<div id="${id}"[^>]*></div>\\s*`), "");
  }
  views = views.replace(/<!--@\/?coach-panel-->/g, "");
  const portal = JSON.stringify({ module: key, name: m.name, firstTab: m.tabs[0], tabs: m.tabs }).replace(/</g, "\\u003c");
  const html = page
    .replace("{{TITLE}}", esc(`${cfg.siteTitle} · ${m.name}`))
    .replace("{{HEADING}}", esc(`iFeel · ${m.name}`))
    .replace("{{BADGE}}", m.badge ? badge(m.badge) : "")
    .replace("{{UTILITIES}}", m.utilities ? utilities : "")
    .replace("{{NAV}}", nav)
    .replace("{{VIEWS}}", views)
    .replace("{{PORTAL_JSON}}", portal);
  fs.mkdirSync(path.join(out, key), { recursive: true });
  fs.writeFileSync(path.join(out, key, "index.html"), html);
  console.log(`built /${key}/  (${m.tabs.length} screen${m.tabs.length > 1 ? "s" : ""}, ${(html.length / 1024).toFixed(0)} KB)`);
}

// Home page listing the modules (each module address is protected separately in Cloudflare Access)
const cards = Object.entries(cfg.modules).map(([key, m]) => `
      <a href="/${key}/" class="block bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-teal-400 transition">
        <div class="text-[11px] font-bold uppercase tracking-widest text-teal-700">${esc(m.who)}</div>
        <h2 class="text-lg font-extrabold text-slate-900 mt-1">${esc(m.name)}</h2>
        <p class="text-sm text-slate-600 mt-2">${esc(m.description)}</p>
        <div class="mt-3 text-xs font-semibold text-teal-700">Open /${esc(key)}/ →</div>
      </a>`).join("");
fs.writeFileSync(path.join(out, "index.html"), `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex" />
<title>${esc(cfg.siteTitle)}</title><script src="https://cdn.tailwindcss.com/3.4.17"></script>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet"><style>body{font-family:Inter,system-ui,sans-serif;background:#F8FAFC}</style></head>
<body class="min-h-screen"><main class="max-w-5xl mx-auto px-4 py-10">
  <div class="flex items-center gap-4 mb-8"><img src="/assets/logo.png" alt="iFeel" class="h-16 w-auto" /><div><h1 class="text-2xl font-extrabold text-slate-900">${esc(cfg.siteTitle)}</h1><p class="text-sm text-slate-500">Choose your module. You can open only the ones you have been given access to.</p></div></div>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${cards}
  </div></main></body></html>
`);
fs.writeFileSync(path.join(out, "_headers"), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: same-origin\n/assets/*\n  Cache-Control: public, max-age=300\n`);
console.log("built home page");

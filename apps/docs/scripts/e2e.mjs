// Browser check of the built site (pnpm build first): the landing page, hydration,
// client navigation, the component studio, the components wall, blog, icons,
// search, the registry and other static files, and 404.
//
//   node scripts/e2e.mjs            serves dist on :5350

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";
const dir = path.resolve(import.meta.dirname, "../dist");
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".md": "text/markdown",
  ".txt": "text/plain",
  ".json": "application/json",
  ".xml": "application/xml",
  ".woff2": "font/woff2",
};
const server = http
  .createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    for (const f of [p, p + ".html", path.join(p, "index.html")]) {
      const file = path.join(dir, f);
      if (fs.existsSync(file) && fs.statSync(file).isFile()) {
        res.writeHead(200, {
          "content-type": types[path.extname(file)] ?? "application/octet-stream",
        });
        return res.end(fs.readFileSync(file));
      }
    }
    res.writeHead(404, { "content-type": "text/html" });
    res.end(fs.readFileSync(path.join(dir, "404.html")));
  })
  .listen(5350);
const base = "http://localhost:5350";
let failed = 0;
const check = (label, ok, detail = "") => {
  console.log((ok ? "PASS" : "FAIL") + "  " + label + (detail ? "  (" + detail + ")" : ""));
  if (!ok) failed++;
};
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on(
  "console",
  (m) => m.type() === "error" && !m.text().includes("404") && errors.push(m.text()),
);

const home = await (await fetch(base + "/")).text();
check("home is prerendered", home.includes("Native SolidJS 2 UI") && /\d+ components/.test(home));

await page.goto(base + "/", { waitUntil: "networkidle" });
check(
  "home hero and gallery demos render",
  (await page.locator("[data-demo]").count()) >= 3 &&
    (await page.locator(".recharts-wrapper, svg").count()) > 5,
);

const raw = await (await fetch(base + "/docs/badge")).text();
check(
  "component page prerenders its demo",
  raw.includes(">Cone King<") && raw.includes(">Badge</h1>"),
);
check("usage code is highlighted", raw.includes('class="shiki'));

await page.goto(base + "/docs/segmented-control", { waitUntil: "networkidle" });
check("component h1", (await page.textContent("main h1")) === "Segmented Control");
const radios = page.locator("#preview [data-demo] [role=radio]");
const second = radios.nth(1);
await second.click();
check("live demo is interactive", (await second.getAttribute("aria-checked")) === "true");

await page.goto(base + "/docs/button?device=mobile&example=sizes", { waitUntil: "networkidle" });
check(
  "studio reads ?device and ?example after hydration",
  // device=mobile draws the phone frame.
  (await page.locator("[data-device=phone]").count()) === 1 &&
    (await page.getByRole("tab", { name: /Sizes/ }).getAttribute("aria-selected")) === "true",
);
// The studio keeps the example in the query with history.replaceState, which fires no load event.
// Variants is the default (first) tab, so choosing it drops ?example=.
await page.getByRole("tab", { name: /Variants/ }).click();
await page.waitForFunction(() => !location.search.includes("example="));
await page.getByRole("tab", { name: /Sizes/ }).click();
await page.waitForFunction(() => location.search.includes("example=sizes"));
check("studio writes the example to the URL", page.url().includes("example=sizes"));
await page.getByRole("radio", { name: "Code" }).click();
check(
  "studio shows the example source with installed imports",
  (await page.locator("#preview").innerText()).includes("@/components/ui/button"),
);

await page.evaluate(() => (window.__marker = 1));
await page.click("aside a[href='/docs/badge']");
await page.waitForFunction(() => document.querySelector("main h1")?.textContent === "Badge");
check("sidebar navigates on the client", await page.evaluate(() => window.__marker === 1));
check("title tag", (await page.title()) === "Badge · AshlarUI", await page.title());

const tree = await (await fetch(base + "/docs/tree-view")).text();
check("tree view demo is prerendered", tree.includes('role="tree"'));
await page.goto(base + "/docs/tree-view", { waitUntil: "networkidle" });
check(
  "every folder in the tree view demo has its icon",
  (await page.locator("#preview [role=treeitem]:has-text('src') svg").count()) >= 2,
);

await page.goto(base + "/docs/components#charts", { waitUntil: "networkidle" });
const cards = page.locator("main ul > li");
const visible = await cards.evaluateAll((els) => els.filter((e) => !e.hidden).length);
check("components wall filters by the hash", visible > 5 && visible < (await cards.count()));
await page.waitForTimeout(500);
check("wall demos mount when visible", (await page.locator("main ul [data-demo]").count()) > 0);

await page.goto(base + "/blog/introducing-ashlarui", { waitUntil: "networkidle" });
check(
  "blog post renders",
  (await page.textContent("main h1"))?.startsWith("Introducing AshlarUI") &&
    (await page.locator(".typeset h2").count()) > 2,
);
await page.goto(base + "/blog", { waitUntil: "networkidle" });
check("blog index lists posts", (await page.locator("main a[href^='/blog/']").count()) >= 6);

await page.goto(base + "/icons", { waitUntil: "networkidle" });
await page.getByRole("searchbox").fill("folder");
check(
  "icon search filters",
  (await page.locator("[data-glyph]:visible").count()) === 1 &&
    (await page.locator("[data-glyph=folder]:visible").count()) === 1,
);

await page.goto(base + "/docs/theming", { waitUntil: "networkidle" });
await page.click("[data-slot=accent-picker] [data-accent=blue]");
check(
  "accent picker sets data-accent",
  (await page.getAttribute("html", "data-accent")) === "blue",
);
check("swatches drawn", (await page.locator("[data-slot=swatches] code").count()) > 40);

await page.goto(base + "/docs/motion", { waitUntil: "networkidle" });
check(
  "motion patterns demo renders",
  (await page.locator("[data-slot=motion-patterns] *").count()) > 3,
);

await page.keyboard.press("Meta+k");
await page.waitForSelector("[role=dialog] input");
await page.waitForTimeout(200);
await page.keyboard.type("date picker");
await page.waitForTimeout(200);
await page.keyboard.press("Enter");
await page.waitForURL("**/docs/date-picker");
check("search opens a component", (await page.textContent("main h1")) === "Date Picker");

for (const [u, type] of [
  ["/docs/badge.md", "text/markdown"],
  ["/llms.txt", "text/plain"],
  ["/robots.txt", "text/plain"],
  ["/sitemap.xml", "application/xml"],
  ["/blog/rss.xml", "application/xml"],
  ["/r/button.json", "application/json"],
  ["/r/registry.json", "application/json"],
]) {
  const r = await fetch(base + u);
  check(u + " served", r.status === 200 && (r.headers.get("content-type") ?? "").startsWith(type));
}
const item = await (await fetch(base + "/r/button.json")).json();
check(
  "registry item inlines its files with installed paths",
  item.name === "button" &&
    item.files[0].content.includes("@/lib/control-size") &&
    item.registryDependencies.every((d) => d.startsWith("https://ashlarui.com/r/")),
);
const llms = await (await fetch(base + "/llms.txt")).text();
check("llms.txt lists the components", llms.includes("[Tree View]") && llms.includes("## Charts"));
// Languages: /zh-hant/ and /ja/ render the same pages with the site's words translated, and
// every site link keeps the prefix (lib/i18n.ts).
const ja = await (await fetch(base + "/ja/")).text();
check(
  "/ja/ is prerendered in Japanese with hreflang",
  ja.includes('lang="ja"') && ja.includes("ネイティブ SolidJS 2 UI") && ja.includes('hreflang="zh-Hant"'),
);
const zhButton = await (await fetch(base + "/zh-hant/docs/button")).text();
check(
  "/zh-hant/docs/button: Chinese chrome, links keep /zh-hant/",
  zhButton.includes("本頁內容") && !/<a[^>]+href="\/docs\/[a-z-]+"/.test(zhButton),
);
check(
  "/ja/docs/installation: Markdown links keep /ja/",
  (await (await fetch(base + "/ja/docs/installation")).text()).includes('href="/ja/docs/theming"'),
);
await page.goto(base + "/ja/docs/button", { waitUntil: "networkidle" });
// The pager closes the article; its name is translated (ページ送り), so find it by place.
const pager = page.locator("main article > nav").last();
check("pager is named in Japanese", (await pager.getAttribute("aria-label")) === "ページ送り");
const nextPage = pager.locator("a").last();
const nextHref = await nextPage.getAttribute("href");
await nextPage.click();
await page.waitForURL((u) => u.pathname === nextHref);
check(
  "client navigation stays in Japanese",
  nextHref?.startsWith("/ja/docs/") && (await page.evaluate(() => document.documentElement.lang)) === "ja",
);

const nf = await page.goto(base + "/nope");
check("404 page", nf.status() === 404 && (await page.textContent("main h1")) === "Not found");
check("no console errors", errors.length === 0, errors.slice(0, 3).join(" / "));
await browser.close();
server.close();
console.log(failed ? failed + " failed" : "All passed");
process.exit(failed ? 1 : 0);

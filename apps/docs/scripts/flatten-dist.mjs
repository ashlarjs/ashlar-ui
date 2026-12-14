// After `ashlar build`: make dist/ the static site. The deploy uploads apps/docs/dist as is
// (and writes build.txt and _headers into it), so move the prerendered pages up from
// dist/client and drop dist/server, which a static deploy never runs.
//
//   node scripts/flatten-dist.mjs

import fs from "node:fs";
import path from "node:path";

const dist = path.resolve(import.meta.dirname, "../dist");
const client = path.join(dist, "client");
if (!fs.existsSync(path.join(client, "index.html"))) {
  console.error(`flatten-dist: no static build in ${client}; run ashlar build first.`);
  process.exit(1);
}
const staged = `${dist}.static`;
fs.rmSync(staged, { recursive: true, force: true });
fs.renameSync(client, staged);
fs.rmSync(dist, { recursive: true, force: true });
fs.renameSync(staged, dist);
console.log("flatten-dist: dist/ is the static site");

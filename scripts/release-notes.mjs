#!/usr/bin/env node
// Release notes for AshlarUI, read and written in apps/docs/src/routes/docs/changelog.mdx.
//
//   node scripts/release-notes.mjs draft <from>..<to>   notes from the commit subjects in a range
//   node scripts/release-notes.mjs latest               the newest "## vX.Y.Z — date" version
//   node scripts/release-notes.mjs extract X.Y.Z        that version's entry, without its heading
//   node scripts/release-notes.mjs insert X.Y.Z <file>  add <file> as the newest entry
//
// CHANGELOG=<path> reads another copy, such as the one on origin/dev.
//
// Feature PRs squash into dev, so each commit subject on dev is a PR title:
// "type(scope)!: subject (#12)". feat → Added; fix → Fixed; perf, refactor, style → Changed;
// "!" or "BREAKING CHANGE" → Breaking. docs, chore, ci, test and build stay out of the notes.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const CHANGELOG =
  process.env.CHANGELOG || fileURLToPath(new URL("../apps/docs/src/routes/docs/changelog.mdx", import.meta.url));
const HEADING = /^## v(\d+\.\d+\.\d+) — (\d{4}-\d{2}-\d{2})$/;
const SECTIONS = [
  ["breaking", "Breaking"],
  ["added", "Added"],
  ["changed", "Changed"],
  ["fixed", "Fixed"],
];
const KIND = { feat: "added", fix: "fixed", perf: "changed", refactor: "changed", style: "changed" };

function fail(message) {
  console.error(`release-notes: ${message}`);
  process.exit(1);
}

function draft(range) {
  const log = execFileSync("git", ["log", "--no-merges", "--format=%s%x1f%b%x1e", range], { encoding: "utf8" });
  const groups = Object.fromEntries(SECTIONS.map(([key]) => [key, []]));
  for (const record of log.split("\x1e")) {
    const [subject = "", body = ""] = record.trim().split("\x1f");
    const m = subject.match(/^(\w+)(?:\(([^)]*)\))?(!)?: (.+)$/);
    if (!m) continue;
    const [, type, , bang, text] = m;
    const breaking = Boolean(bang) || /^BREAKING[ -]CHANGE:/m.test(body);
    const kind = breaking ? "breaking" : KIND[type];
    if (!kind) continue;
    groups[kind].push(`- ${text[0].toUpperCase()}${text.slice(1)}`);
  }
  const out = SECTIONS.filter(([key]) => groups[key].length).map(
    ([key, title]) => `### ${title}\n\n${groups[key].join("\n")}`,
  );
  return out.length ? out.join("\n\n") : "### Changed\n\n- (no user-facing changes found; describe this release)";
}

function entries() {
  const lines = readFileSync(CHANGELOG, "utf8").split("\n");
  const found = [];
  lines.forEach((line, i) => {
    const m = line.match(HEADING);
    if (m) found.push({ version: m[1], line: i });
  });
  return { lines, found };
}

function extract(version) {
  const { lines, found } = entries();
  const at = found.findIndex((e) => e.version === version);
  if (at < 0) fail(`no "## v${version} — YYYY-MM-DD" entry in ${CHANGELOG}`);
  // The entry runs to the next "## " heading, versioned or dated.
  let end = lines.findIndex((l, i) => i > found[at].line && l.startsWith("## "));
  if (end < 0) end = lines.length;
  return lines.slice(found[at].line + 1, end).join("\n").trim();
}

function insert(version, file) {
  const { lines, found } = entries();
  if (found.some((e) => e.version === version)) fail(`v${version} is already in the changelog`);
  // New entries go above the first "## " heading, after the frontmatter and any intro.
  const first = lines.findIndex((l) => l.startsWith("## "));
  const at = first < 0 ? lines.length : first;
  const date = new Date().toLocaleDateString("sv"); // YYYY-MM-DD, local time
  const entry = [`## v${version} — ${date}`, "", readFileSync(file, "utf8").trim(), ""];
  lines.splice(at, 0, ...entry);
  writeFileSync(CHANGELOG, lines.join("\n"));
}

const [command, arg, file] = process.argv.slice(2);
if (command === "draft" && arg) console.log(draft(arg));
else if (command === "latest") console.log(entries().found[0]?.version ?? "");
else if (command === "extract" && arg) console.log(extract(arg));
else if (command === "insert" && arg && file) insert(arg, file);
else fail("usage: draft <range> | latest | extract X.Y.Z | insert X.Y.Z <file>");

import type { ComponentDoc } from "./doc-types";
import type { RegistryItem } from "./docs";
import { SITE } from "./site";

/**
 * Turn a guide's MDX source into plain Markdown for its `.md` twin: drop imports and frontmatter,
 * and render the few MDX components we use as their Markdown equivalents.
 */
export function mdxToMarkdown(source: string, title: string, description: string): string {
  let s = source.replace(/^---[\s\S]*?---\n/, "").replace(/^import .*\n/gm, "");
  s = s.replace(/\$\{SITE\}/g, SITE);
  // <Pm command="…" /> and <Pm command={`…`} />
  s = s.replace(/<Pm command=(?:"([^"]*)"|\{`([^`]*)`\})\s*\/>/g, (_, a, b) => "```bash\n" + (a ?? b) + "\n```");
  // <Code title="x" lang="y" code={`…`} /> (any attribute order)
  s = s.replace(/<Code([^>]*?)code=\{`([\s\S]*?)`\}\s*\/>/g, (_, attrs: string, code: string) => {
    const lang = attrs.match(/lang="([^"]+)"/)?.[1] ?? "tsx";
    const file = attrs.match(/title="([^"]+)"/)?.[1];
    return (file ? `\`${file}\`\n\n` : "") + "```" + lang + "\n" + code + "\n```";
  });
  s = s.replace(/<Callout(?:\s+title="([^"]*)")?[^>]*>([\s\S]*?)<\/Callout>/g, (_, t, body: string) =>
    [t ? `> **${t}**` : "", ...body.trim().split("\n").map((l) => `> ${l.trim()}`)].filter(Boolean).join("\n"),
  );
  s = s.replace(/<Step title="([^"]*)">/g, "### $1").replace(/<\/?Steps>|<\/Step>/g, "");
  s = s.replace(/<Swatches part="(\w+)" \/>/g, "(See the live $1 table on the web page.)");
  s = s.replace(/<div class="not-typeset">[\s\S]*?<\/div>\n?/g, "");
  return `# ${title}\n\n${description}\n\n${tidy(s)}\n`;
}

/**
 * Outside code fences: drop the indentation MDX children carry, and put blank lines around
 * headings, quotes and fences. Inside fences nothing changes, so code keeps its indentation.
 */
function tidy(md: string): string {
  const parts = md.split(/(```[\s\S]*?```)/g);
  const text = parts
    .map((part, i) => (i % 2 === 1 ? `\n\n${part}\n\n` : part.replace(/^[ \t]+/gm, "").replace(/^(#{1,6} .*)$/gm, "\n$1\n")))
    .join("");
  return text.replace(/\n{3,}/g, "\n\n").trim();
}

/** A component page as Markdown: summary, install, usage, examples with source, notes and API. */
export function componentMarkdown(item: RegistryItem, doc: ComponentDoc | undefined, sources: { title: string; source: string }[]): string {
  const install = item.meta?.pro
    ? ["## Get Pro", "", "This is an AshlarUI Pro item. Its source comes with AshlarUI Pro, which is not on sale yet.", ""]
    : ["## Install", "", "```bash", `pnpm dlx shadcn@latest add ${SITE}/r/${item.name}.json`, "```", ""];
  const out = [`# ${item.title}`, "", item.description ?? "", "", ...install];
  const list = (title: string, lines?: string[]) => lines?.length && out.push(`## ${title}`, "", ...lines.map((l) => `- ${l}`), "");
  list("When to use", doc?.whenToUse);
  list("When not to use", doc?.whenNotToUse);
  if (doc) {
    out.push("## Usage", "", "```tsx", doc.usage.imports, "```", "", "```tsx", doc.usage.code, "```", "");
    if (doc.composition) out.push("## Composition", "", "```text", doc.composition, "```", "");
  }
  if (sources.length) out.push("## Examples", "");
  for (const s of sources) out.push(`### ${s.title}`, "", "```tsx", s.source, "```", "");
  if (doc?.notes?.length) {
    out.push("## Notes", "");
    for (const n of doc.notes) out.push(`### ${n.title}`, "", n.body, "");
  }
  if (doc?.api.length) {
    out.push("## API reference", "");
    for (const part of doc.api) {
      out.push(`### ${part.name}`, "");
      if (part.description) out.push(part.description, "");
      if (part.extends) out.push(`Extends \`${part.extends}\`.`, "");
      out.push("| Prop | Type | Default | Description |", "| --- | --- | --- | --- |");
      for (const p of part.props) {
        const esc = (v: string) => v.replace(/\|/g, "\\|");
        out.push(`| \`${p.name}\`${p.required ? " (required)" : ""} | \`${esc(p.type)}\` | ${p.default ? `\`${esc(p.default)}\`` : "—"} | ${esc(p.description ?? "")} |`);
      }
      out.push("");
      if (part.dataAttributes?.length) out.push(...part.dataAttributes.map((a) => `- \`${a.name}\` ${a.description}`), "");
    }
  }
  list("Accessibility", doc?.accessibility);
  return out.join("\n");
}

import { localize, type Locale } from "./i18n";

/** Parse only inline code and local component references. Never accept raw markup or arbitrary URLs. */
export function inline(text: string | undefined, locale: Locale = "en"): string {
  if (!text) return "";
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/`([^`]+)`|\[([^\]\n]+)\]\(\/docs\/([a-z0-9-]+)\/?\)/g, (_, code, label, slug) => {
      if (code) return `<code class="rounded-sm bg-fill-hover px-1 py-px font-mono text-[0.92em]">${code}</code>`;
      const href = localize(`/docs/${slug}/`, locale);
      return `<a href="${href}" class="font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-current outline-none focus-key:decoration-current focus-key:decoration-2" data-focus="self">${label}</a>`;
    });
}

/** inline() for text that sits inside a control: inline code is kept, links become their label. */
export function inlinePlain(text: string | undefined): string {
  if (!text) return "";
  return inline(text.replace(/\[([^\]\n]+)\]\(\/docs\/[a-z0-9-]+\/?\)/g, "$1"));
}

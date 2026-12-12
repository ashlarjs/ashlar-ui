import { codeToHtml } from "shiki";

/** Highlight at build time with both themes as CSS variables; globals.css picks one per mode. */
export function highlight(code: string, lang = "tsx"): Promise<string> {
  return codeToHtml(code.trim(), {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  });
}

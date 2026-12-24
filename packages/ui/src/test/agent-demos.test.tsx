/// <reference types="vite/client" />
import type { Component } from "solid-js";
import { flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { cleanup, render, settle } from "./render";
import names from "./agent-components.json";

/*
 * Uses the docs demos to exercise every agent, AI and workflow component: each one must name its
 * controls, keep broken numbers out of the page, and survive a press on every button it shows.
 */
const demos = import.meta.glob<{ default: Component }>(
  "../../../../apps/docs/registry/examples/*-demo.tsx",
);
const broken = /\bNaN\b|\bInfinity\b|\bundefined\b|\[object Object\]/;

function name(el: Element): string {
  const ids = el.getAttribute("aria-labelledby");
  if (ids)
    return ids
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ")
      .trim();
  const label = el.getAttribute("aria-label") ?? (el as HTMLInputElement).labels?.[0]?.textContent;
  return (label || el.textContent || el.getAttribute("title") || "").trim();
}
const attributes = (root: Element) =>
  [...root.querySelectorAll("*")].flatMap((el) => [...el.attributes].map((a) => a.value));

describe("agent component demos", () => {
  for (const item of names) {
    it(item, async () => {
      const load = demos[`../../../../apps/docs/registry/examples/${item}-demo.tsx`];
      expect(load, "every component needs a demo").toBeDefined();
      const Demo = (await load()).default;
      const errors = vi.spyOn(console, "error");
      const { container } = render(() => <Demo />);
      await settle();
      expect(container.childElementCount).toBeGreaterThan(0);

      const check = (when: string) => {
        expect(document.body.textContent, when).not.toMatch(broken);
        expect(
          attributes(document.body).filter((v) => broken.test(v)),
          when,
        ).toEqual([]);
        const unnamed = [
          ...document.body.querySelectorAll("button, input:not([type=hidden]), textarea, select"),
        ].filter((el) => !el.closest("[aria-hidden=true]") && !name(el));
        expect(
          unnamed.map((el) => el.outerHTML.slice(0, 160)),
          when,
        ).toEqual([]);
      };
      check("at rest");
      for (const button of [...container.querySelectorAll("button")]) {
        if (!button.isConnected || button.disabled) continue;
        button.click();
        flush();
        await settle();
        check(`after pressing "${name(button)}"`);
      }
      expect(errors).not.toHaveBeenCalled();
      errors.mockRestore();
      cleanup();
    });
  }
});

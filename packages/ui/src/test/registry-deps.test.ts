/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import registry from "../../../registry/registry.json";

type Item = { name: string; registryDependencies?: string[]; files?: { path: string }[] };
const items = new Map((registry.items as Item[]).map((i) => [i.name, i]));
const sources = import.meta.glob<string>(["../components/*.tsx", "../lib/*.{ts,tsx}"], { query: "?raw", import: "default", eager: true });

/** Every item installing `name` pulls in, following registryDependencies. */
function closure(name: string, seen = new Set<string>()) {
  if (seen.has(name)) return seen;
  seen.add(name);
  for (const d of items.get(name)?.registryDependencies ?? []) closure(d, seen);
  return seen;
}

describe("registry dependencies", () => {
  it("installing color-picker no longer pulls in date-picker, calendar or select (ASH-101)", () => {
    const all = closure("color-picker");
    expect(all.has("date-picker")).toBe(false);
    expect(all.has("calendar")).toBe(false);
    expect(all.has("select")).toBe(false);
    expect(all.has("picker")).toBe(true);
  });

  it("color-picker's source only imports components it lists", () => {
    const src = sources["../components/color-picker.tsx"];
    const imported = [...src.matchAll(/from "\.\/([\w-]+)"/g)].map((m) => m[1]);
    const listed = closure("color-picker");
    expect(imported.filter((name) => !listed.has(name))).toEqual([]);
  });
});

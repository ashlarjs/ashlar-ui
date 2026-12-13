/// <reference types="vite/client" />
import type { Component } from "solid-js";
import { describe, expect, it } from "vitest";
import baseline from "./diagnostics-baseline.json";
import { collectDiagnostics } from "./diagnostics";
import { cleanup, render, settle } from "./render";

/*
 * Mounts every docs demo (apps/docs/registry/examples) with Solid's dev diagnostics on and fails
 * on any warning or error the demo is not already known for in diagnostics-baseline.json. The
 * baseline only shrinks: fix a demo, then delete its entry. HOT_SCOPE_* (time budgets) are left
 * out: they depend on the machine, not the code.
 */
const demos = import.meta.glob<{ default: Component }>("../../../../apps/docs/registry/examples/**/*.tsx");
const known = baseline.known as Record<string, string[]>;
const skip = baseline.skip as Record<string, string>;

describe("docs demos raise no new Solid diagnostics", () => {
  for (const [path, load] of Object.entries(demos)) {
    const name = path.replace(/^.*registry\/examples\//, "");
    it.skipIf(name in skip)(name, async () => {
      const allowed = new Set(known[name] ?? []);
      const found = await collectDiagnostics(async () => {
        const mod = await load();
        render(() => <mod.default />);
        await settle(30);
        // Unmount inside the capture, so cleanup-time diagnostics count too.
        cleanup();
      });
      const fresh = found
        .filter((d) => !allowed.has(d.code) && !d.code.startsWith("HOT_SCOPE")).map((d) => `${d.code}: ${d.message.split("\n")[0]}${d.where ? ` (in ${d.where})` : ""}`);
      expect(fresh).toEqual([]);
    });
  }
});

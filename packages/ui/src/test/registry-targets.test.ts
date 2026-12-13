import { describe, expect, it } from "vitest";
import { installTarget } from "../../../../apps/docs/lib/install-target";
import registry from "../../../registry/registry.json";

type File = { path: string; target?: string };
const targets = (registry.items as { name: string; files?: File[] }[]).flatMap((i) =>
  (i.files ?? []).filter((f) => f.target).map((f) => ({ item: i.name, target: f.target as string })),
);

describe("registry install targets (ASH-92)", () => {
  it("serves component and lib targets against the consumer's aliases, so a custom ui alias is respected", () => {
    const literal = targets.filter(({ target }) => /^(src\/)?(components|lib|hooks)\//.test(installTarget(target)));
    expect(literal).toEqual([]);
    expect(installTarget("components/ui/charts/area.tsx")).toBe("@ui/charts/area.tsx");
    expect(installTarget("components/ui/icons.tsx")).toBe("@ui/icons.tsx");
    expect(installTarget("components/x.tsx")).toBe("@components/x.tsx");
    expect(installTarget("lib/x.ts")).toBe("@lib/x.ts");
  });

  it("leaves targets outside the aliased folders alone", () => {
    expect(installTarget("src/styles/ashlar/globals.css")).toBe("src/styles/ashlar/globals.css");
    for (const { target } of targets.filter((t) => t.target.endsWith(".css"))) expect(installTarget(target)).toBe(target);
  });
});

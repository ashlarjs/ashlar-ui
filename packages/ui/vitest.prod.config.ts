import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vitest/config";

/**
 * The async-mount checks again on Solid's production build, where a component body that reads a
 * pending value does not throw: its <Loading> re-runs the subtree and never settles. Run with
 * NODE_ENV=production (see the test script), or Vitest resolves Solid's dev build.
 */
export default defineConfig({
  plugins: [solid({ dev: false })],
  resolve: { conditions: ["production", "browser"] },
  test: {
    environment: "jsdom",
    include: ["src/test/async-mount.test.tsx"],
    setupFiles: ["./src/test/setup.ts"],
    env: { SOLID_BUILD: "production" },
  },
});

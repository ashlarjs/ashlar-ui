import { OBSERVE } from "solid-js";
import { attribution } from "solid-js/attribution";

export type Diagnostic = { code: string; severity: string; message: string; where?: string };

/**
 * Collects Solid's dev diagnostics (STRICT_READ_UNTRACKED, EFFECT_RELAY_TEAR, SILENT_HOLD…) while
 * `run` executes, without the wall-clock CPU budgets (see below). The attribution engine is on, as the Solid Vite plugin turns it on in dev, so
 * the perf and responsiveness checks report too. Info-level entries are dropped: only what the
 * console would show as a warning or error is returned.
 */
export async function collectDiagnostics(run: () => unknown | Promise<unknown>): Promise<Diagnostic[]> {
  // The CPU-time budgets (HOT_SCOPE_TIME: 8ms per scope a second; WASTED_RECOMPUTE: 2ms) measure the
  // machine as much as the code: on a loaded CI runner or a parallel run they fire on their own. These
  // tests assert correctness, so those two checks are off; every count- and order-based check stays on.
  attribution.enable({ hotTime: false, wastedRecompute: false } as Parameters<typeof attribution.enable>[0]);
  const capture = OBSERVE!.diagnostics.capture();
  try {
    await run();
  } finally {
    attribution.disable();
  }
  return (capture.stop() as Array<Diagnostic & { ownerPath?: string[]; loc?: string }>)
    .filter((d) => d.severity === "warn" || d.severity === "error")
    .map(({ code, severity, message, ownerPath, loc }) => ({
      code,
      severity,
      message,
      where: [ownerPath?.join(" › "), loc].filter(Boolean).join(" at ") || undefined,
    }));
}

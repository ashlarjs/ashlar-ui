import { OBSERVE } from "solid-js";
import { attribution } from "solid-js/attribution";

export type Diagnostic = { code: string; severity: string; message: string; where?: string };

/**
 * Collects Solid's dev diagnostics (STRICT_READ_UNTRACKED, EFFECT_RELAY_TEAR, SILENT_HOLD…) while
 * `run` executes. The attribution engine is on, as the Solid Vite plugin turns it on in dev, so
 * the perf and responsiveness checks report too. Info-level entries are dropped: only what the
 * console would show as a warning or error is returned.
 */
export async function collectDiagnostics(run: () => unknown | Promise<unknown>): Promise<Diagnostic[]> {
  attribution.enable();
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

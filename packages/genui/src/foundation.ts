// A view is selected from the host catalog. No remote code, URLs or event handlers.
export function exact(value: unknown, fields: string[]): asserts value is Record<string, unknown> {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).length !== fields.length ||
    fields.some((f) => !Object.hasOwn(value, f))
  )
    throw Error("Unexpected response shape");
}

export function planResponse<T extends string>(catalog: readonly T[], name: unknown): T {
  if (typeof name !== "string" || !catalog.includes(name as T)) throw Error("Unknown view");
  return name as T;
}

// One instance per response. Never merge server props into user edits.
export function localRows<T>(key: (row: T) => string) {
  const edits = new Map<string, Partial<T>>();
  return {
    edit(row: T, patch: Partial<T>) {
      const id = key(row);
      edits.set(id, { ...edits.get(id), ...patch });
    },
    read(row: T): T {
      return { ...row, ...edits.get(key(row)) };
    },
    reset() {
      edits.clear();
    },
  };
}

export async function readView<V extends string, R>(
  stream: ReadableStream<Uint8Array>,
  catalog: readonly V[],
  validate: (row: unknown, view: V, index: number) => R,
  update: (view: V, rows: readonly R[]) => void,
  maxRows = 32,
) {
  const reader = stream.getReader(),
    decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "",
    view: V | undefined,
    model = "",
    finished = false,
    size = 0;
  const rows: R[] = [];
  try {
    for (;;) {
      const chunk = await reader.read();
      size += chunk.value?.length ?? 0;
      if (size > 131072) throw Error("Response too large");
      text += decoder.decode(chunk.value, { stream: !chunk.done });
      const lines = text.split("\n");
      text = lines.pop()!;
      for (const line of lines) {
        if (finished) throw Error("Trailing data");
        const frame: unknown = JSON.parse(line);
        if (view === undefined) {
          exact(frame, ["view", "model"]);
          view = planResponse(catalog, frame.view);
          if (typeof frame.model !== "string" || !frame.model.trim() || frame.model.length > 256)
            throw Error("Missing model");
          model = frame.model;
        } else if (frame && typeof frame === "object" && "done" in frame) {
          exact(frame, ["done"]);
          if (!rows.length || frame.done !== rows.length) throw Error("Bad count");
          finished = true;
        } else {
          exact(frame, ["index", "row"]);
          if (frame.index !== rows.length || rows.length >= maxRows) throw Error("Invalid index");
          rows.push(validate(frame.row, view, rows.length));
        }
        if (!finished) update(view, rows.slice());
      }
      if (chunk.done) break;
    }
    if (text || !finished || view === undefined) throw Error("Incomplete response");
    return { view, model, rows };
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

// Missing observations stay visible at the end, never ranked as zero.
export function compareRows<T>(
  rows: readonly T[],
  score: (row: T) => number,
  match: (row: T) => boolean,
) {
  const value = (item: T) => {
    const v = score(item);
    return Number.isFinite(v) && v >= 0 ? v : Infinity;
  };
  const ordered = rows.filter(match).sort((a, b) => value(a) - value(b));
  const peak = ordered.reduce((n, r) => (Number.isFinite(value(r)) ? Math.max(n, value(r)) : n), 0);
  return { ordered, peak };
}

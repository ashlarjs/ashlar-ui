import { useLocation, useNavigate, useSearchParams } from "@solidjs/router";
import type { Accessor } from "solid-js";

export type QueryStateOptions<T> = {
  /** Value used when the query param is absent or invalid (and on the server for a static page). */
  defaultValue: T;
  /** Parse a raw query string value; return `null` to fall back to `defaultValue`. */
  parse?: (raw: string) => T | null;
  /** Serialize the value into a query string value. Defaults to `String(value)`. */
  serialize?: (value: T) => string;
  /** Remove the query param when set back to `defaultValue`. Default `true` (matches nuqs). */
  clearOnDefault?: boolean;
  /** History mode: `"replace"` (default) avoids polluting back stack; `"push"` adds an entry. */
  history?: "replace" | "push";
};

/**
 * nuqs-style URL query state, read from and written to the router's search params.
 *
 * A static page hydrates at its build-time URL, without the visitor's query string, so the first
 * render matches the server's HTML at `defaultValue`. AshlarJS then moves the router to the real URL
 * and the value follows it, as it does for back and forward.
 */
export function createQueryState<T extends string | number | boolean>(
  key: string,
  options: QueryStateOptions<T>,
): [Accessor<T>, (next: T | ((prev: T) => T)) => void] {
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const value: Accessor<T> = () => {
    const raw = params[key];
    const first = Array.isArray(raw) ? raw[0] : raw;
    if (first == null) return options.defaultValue;
    const parsed = options.parse ? options.parse(first) : (first as unknown as T);
    return parsed === null ? options.defaultValue : parsed;
  };

  const setValue = (next: T | ((prev: T) => T)) => {
    const resolved = typeof next === "function" ? (next as (prev: T) => T)(value()) : next;
    const clear = (options.clearOnDefault ?? true) && Object.is(resolved, options.defaultValue);
    const serialize = options.serialize ?? ((v: T) => String(v));
    const nextParams = new URLSearchParams(location.search);
    if (clear) nextParams.delete(key);
    else nextParams.set(key, serialize(resolved));
    const qs = nextParams.toString();
    // Navigate without keeping a stale #hash: @solidjs/router's scrollToHash scrolls to any
    // present hash even when `scroll: false`, which yanks the page down when switching tabs.
    navigate(`${location.pathname}${qs ? `?${qs}` : ""}`, {
      replace: options.history !== "push",
      scroll: false,
    });
  };

  return [value, setValue];
}

/**
 * Writes several query params in one navigation. The router keeps only the last of navigations made
 * in the same tick, so two setters from createQueryState called back to back would drop the first.
 * `null` removes a param.
 */
export function useSetQuery(): (changes: Record<string, string | null>) => void {
  const location = useLocation();
  const navigate = useNavigate();
  return (changes) => {
    const next = new URLSearchParams(location.search);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    navigate(`${location.pathname}${qs ? `?${qs}` : ""}`, { replace: true, scroll: false });
  };
}

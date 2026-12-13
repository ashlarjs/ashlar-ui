import { createSignal, onSettled, type Accessor } from "solid-js";

export type QueryStateOptions<T> = {
  /** Value returned during SSR and when the query param is absent or invalid. */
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

function readParam<T>(key: string, options: QueryStateOptions<T>): T {
  if (typeof window === "undefined") return options.defaultValue;
  const raw = new URLSearchParams(window.location.search).get(key);
  if (raw === null) return options.defaultValue;
  const parsed = options.parse ? options.parse(raw) : (raw as unknown as T);
  return parsed === null ? options.defaultValue : parsed;
}

function writeParam<T>(key: string, value: T, options: QueryStateOptions<T>) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const clearOnDefault = options.clearOnDefault ?? true;
  const serialize = options.serialize ?? ((v: T) => String(v));

  if (clearOnDefault && Object.is(value, options.defaultValue)) {
    url.searchParams.delete(key);
  } else {
    url.searchParams.set(key, serialize(value));
  }

  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next === current) return;

  if (options.history === "push") {
    window.history.pushState(window.history.state, "", next);
  } else {
    window.history.replaceState(window.history.state, "", next);
  }
}

/**
 * nuqs-style URL query state primitive for SolidJS 2.
 * SSR-safe: starts at `defaultValue` for hydration parity, hydrates from `location.search`
 * on mount (`onSettled`), syncs updates back to the URL, and listens to `popstate`.
 */
export function createQueryState<T extends string | number | boolean>(
  key: string,
  options: QueryStateOptions<T>,
): [Accessor<T>, (next: T | ((prev: T) => T)) => void] {
  const [value, setInternal] = createSignal<T>(options.defaultValue as Exclude<T, Function>);

  onSettled(() => {
    const sync = () => {
      const fromUrl = readParam(key, options);
      if (!Object.is(fromUrl, value())) setInternal(() => fromUrl);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  });

  const setValue = (next: T | ((prev: T) => T)) => {
    const resolved = typeof next === "function" ? (next as (prev: T) => T)(value()) : next;
    setInternal(() => resolved);
    writeParam(key, resolved, options);
  };

  return [value, setValue];
}

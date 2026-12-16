import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Combobox, ComboboxContent, ComboboxInput } from "../components/combobox";
import { collectDiagnostics } from "./diagnostics";
import { cleanup, render, settle } from "./render";

type City = { value: string; label: string };

const CITIES: City[] = [
  { value: "lon", label: "London" },
  { value: "ber", label: "Berlin" },
  { value: "tyo", label: "Tokyo" },
  { value: "nyc", label: "New York" },
];

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
};

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function getInput(container: HTMLElement): HTMLInputElement {
  return container.querySelector<HTMLInputElement>('[data-slot="combobox-input"]')!;
}

function typeQuery(input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function itemLabels(): string[] {
  return [...document.querySelectorAll('[data-slot="combobox-item"]')].map((el) => el.textContent?.trim() ?? "");
}

afterEach(cleanup);

describe("Combobox (synchronous options)", () => {
  it("filters options, selects an item, and clears the selection", async () => {
    const onChange = vi.fn();
    const { container } = render(() => (
      <Combobox<City>
        defaultOpen
        options={CITIES}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
        onChange={onChange}
      >
        <ComboboxInput aria-label="City" />
        <ComboboxContent />
      </Combobox>
    ));

    await settle();
    expect(itemLabels()).toEqual(["London", "Berlin", "Tokyo", "New York"]);

    const input = getInput(container);
    typeQuery(input, "tok");
    await settle();
    expect(itemLabels()).toEqual(["Tokyo"]);

    const option = document.querySelector<HTMLElement>('[data-slot="combobox-item"]')!;
    option.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    option.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
    option.click();
    await settle();

    expect(onChange).toHaveBeenCalledWith({ value: "tyo", label: "Tokyo" });
    const clear = container.querySelector<HTMLButtonElement>('[data-slot="combobox-clear"]');
    expect(clear).not.toBeNull();
    clear!.click();
    await settle();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});

describe("Combobox (Solid 2.0 native async loadOptions)", () => {
  it("shows <Loading> on initial mount while keeping the input mounted, then renders options", async () => {
    const first = deferred<City[]>();
    const loadOptions = vi.fn((_q: string, _signal: AbortSignal) => first.promise);

    const { container } = render(() => (
      <Combobox<City>
        defaultOpen
        loadDelay={0}
        loadOptions={loadOptions}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
      >
        <ComboboxInput aria-label="City" />
        <ComboboxContent loadingText="Fetching cities…" />
      </Combobox>
    ));

    await settle();
    expect(getInput(container)).not.toBeNull();
    expect(container.querySelector('[data-slot="combobox-spinner"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="combobox-loading"]')?.textContent).toContain("Fetching cities…");
    expect(loadOptions).toHaveBeenCalledTimes(1);
    expect(loadOptions).toHaveBeenCalledWith("", expect.any(AbortSignal));

    first.resolve([CITIES[0], CITIES[2]]);
    await settle();

    expect(document.querySelector('[data-slot="combobox-loading"]')).toBeNull();
    expect(container.querySelector('[data-slot="combobox-spinner"]')).toBeNull();
    expect(itemLabels()).toEqual(["London", "Tokyo"]);
  });

  it("keeps previous options visible and interactive with data-pending while a new query is in flight", async () => {
    const requests = new Map<string, Deferred<City[]>>();
    const loadOptions = vi.fn((q: string, _signal: AbortSignal) => {
      const d = deferred<City[]>();
      requests.set(q, d);
      return d.promise;
    });
    const onChange = vi.fn();

    const { container } = render(() => (
      <Combobox<City>
        defaultOpen
        loadDelay={0}
        loadOptions={loadOptions}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
        onChange={onChange}
      >
        <ComboboxInput aria-label="City" />
        <ComboboxContent />
      </Combobox>
    ));

    await settle();
    requests.get("")!.resolve([CITIES[0], CITIES[2]]);
    await settle();
    expect(itemLabels()).toEqual(["London", "Tokyo"]);

    const input = getInput(container);
    typeQuery(input, "ber");
    await settle();

    // Previous results stay visible, dimmed with data-pending, and spinner shows in the input well.
    const listRegion = document.querySelector<HTMLElement>('[data-slot="combobox-list"]');
    expect(listRegion).not.toBeNull();
    expect(listRegion!.hasAttribute("data-pending")).toBe(true);
    expect(listRegion!.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector('[data-slot="combobox-spinner"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="combobox-loading"]')).toBeNull();
    expect(itemLabels()).toEqual(["London", "Tokyo"]);

    // Resolve the new query: pending clears and new options land.
    requests.get("ber")!.resolve([CITIES[1]]);
    await settle();

    expect(document.querySelector('[data-slot="combobox-list"]')?.hasAttribute("data-pending")).toBe(false);
    expect(document.querySelector('[data-slot="combobox-list"]')?.getAttribute("aria-busy")).toBeNull();
    expect(container.querySelector('[data-slot="combobox-spinner"]')).toBeNull();
    expect(itemLabels()).toEqual(["Berlin"]);
  });

  it("allows picking a previous option while a new query is still pending", async () => {
    const requests = new Map<string, Deferred<City[]>>();
    const onChange = vi.fn();

    const { container } = render(() => (
      <Combobox<City>
        defaultOpen
        loadDelay={0}
        loadOptions={(q) => {
          const d = deferred<City[]>();
          requests.set(q, d);
          return d.promise;
        }}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
        onChange={onChange}
      >
        <ComboboxInput aria-label="City" />
        <ComboboxContent />
      </Combobox>
    ));

    await settle();
    requests.get("")!.resolve([CITIES[0], CITIES[2]]);
    await settle();

    typeQuery(getInput(container), "ber");
    await settle();
    expect(document.querySelector('[data-slot="combobox-list"]')?.hasAttribute("data-pending")).toBe(true);

    // Click "London" while "ber" is still in flight.
    const london = document.querySelector<HTMLElement>('[data-slot="combobox-item"]')!;
    london.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    london.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
    london.click();
    await settle();

    expect(onChange).toHaveBeenCalledWith(CITIES[0]);
  });

  it("aborts superseded requests via AbortSignal and ignores stale responses", async () => {
    const calls: Array<{ query: string; signal: AbortSignal; d: Deferred<City[]> }> = [];
    const loadOptions = vi.fn((q: string, signal: AbortSignal) => {
      const d = deferred<City[]>();
      calls.push({ query: q, signal, d });
      return d.promise;
    });

    const { container } = render(() => (
      <Combobox<City>
        defaultOpen
        loadDelay={0}
        loadOptions={loadOptions}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
      >
        <ComboboxInput aria-label="City" />
        <ComboboxContent />
      </Combobox>
    ));

    await settle();
    calls[0].d.resolve(CITIES);
    await settle();

    const input = getInput(container);
    typeQuery(input, "b");
    await settle();
    expect(calls[1].query).toBe("b");
    expect(calls[1].signal.aborted).toBe(false);

    // Supersede "b" with "be" before "b" finishes.
    typeQuery(input, "be");
    await settle();
    expect(calls[1].signal.aborted).toBe(true);
    expect(calls[2].query).toBe("be");
    expect(calls[2].signal.aborted).toBe(false);

    // Even if the superseded request ignores abort and resolves late, the graph drops it.
    calls[1].d.resolve([CITIES[3]]);
    await settle();
    expect(itemLabels()).toEqual(["London", "Berlin", "Tokyo", "New York"]);

    calls[2].d.resolve([CITIES[1]]);
    await settle();
    expect(itemLabels()).toEqual(["Berlin"]);
  });

  it("catches errors in <Errored> while keeping the input intact, and recovers on retry or query edit", async () => {
    let shouldFail = true;
    const requests: Array<Deferred<City[]>> = [];
    const loadOptions = vi.fn((q: string, _signal: AbortSignal) => {
      const d = deferred<City[]>();
      requests.push(d);
      if (shouldFail && q === "fail") {
        d.reject(new Error("Search service offline"));
      }
      return d.promise;
    });

    const { container } = render(() => (
      <Combobox<City>
        defaultOpen
        loadDelay={0}
        loadOptions={loadOptions}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
      >
        <ComboboxInput aria-label="City" />
        <ComboboxContent errorText={(err) => (err instanceof Error ? err.message : "Failed")} />
      </Combobox>
    ));

    await settle();
    requests[0].resolve(CITIES);
    await settle();
    expect(itemLabels()).toHaveLength(4);

    // Trigger an erroring query.
    const input = getInput(container);
    typeQuery(input, "fail");
    await settle();

    const alert = document.querySelector('[data-slot="combobox-error"]');
    expect(alert).not.toBeNull();
    expect(alert!.getAttribute("role")).toBe("alert");
    expect(alert!.textContent).toContain("Search service offline");
    // Input stays mounted with the user's query intact.
    expect(getInput(container).value).toBe("fail");

    // Click Retry after fixing the upstream failure.
    shouldFail = false;
    const retry = document.querySelector<HTMLButtonElement>('[data-slot="combobox-retry"]')!;
    expect(retry).not.toBeNull();
    retry.click();
    await settle();

    requests[requests.length - 1].resolve([CITIES[1]]);
    await settle();

    expect(document.querySelector('[data-slot="combobox-error"]')).toBeNull();
    expect(itemLabels()).toEqual(["Berlin"]);
  });

  it("heals <Errored> automatically when the user edits the query, and recovers from initial-load errors on retry", async () => {
    let failFirst = true;
    const requests: Array<{ q: string; d: Deferred<City[]> }> = [];

    const { container } = render(() => (
      <Combobox<City>
        defaultOpen
        loadDelay={0}
        loadOptions={(q) => {
          const d = deferred<City[]>();
          requests.push({ q, d });
          if (failFirst || q === "bad") {
            failFirst = false;
            d.reject(new Error("Temporary outage"));
          }
          return d.promise;
        }}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
      >
        <ComboboxInput aria-label="City" />
        <ComboboxContent />
      </Combobox>
    ));

    // Initial mount fails -> <Errored> renders, retry recovers.
    await settle();
    expect(document.querySelector('[data-slot="combobox-error"]')).not.toBeNull();

    document.querySelector<HTMLButtonElement>('[data-slot="combobox-retry"]')!.click();
    await settle();
    requests[requests.length - 1].d.resolve([CITIES[0]]);
    await settle();
    expect(document.querySelector('[data-slot="combobox-error"]')).toBeNull();
    expect(itemLabels()).toEqual(["London"]);

    // Subsequent query fails -> editing the input heals <Errored> automatically.
    const input = getInput(container);
    typeQuery(input, "bad");
    await settle();
    expect(document.querySelector('[data-slot="combobox-error"]')).not.toBeNull();

    typeQuery(input, "tyo");
    await settle();
    requests[requests.length - 1].d.resolve([CITIES[2]]);
    await settle();
    expect(document.querySelector('[data-slot="combobox-error"]')).toBeNull();
    expect(itemLabels()).toEqual(["Tokyo"]);
  });

  it("re-runs when a reactive signal read before the first await changes", async () => {
    const [region, setRegion] = createSignal<"eu" | "asia">("eu");
    const requests: Array<{ region: string; d: Deferred<City[]> }> = [];

    render(() => (
      <Combobox<City>
        defaultOpen
        loadDelay={0}
        loadOptions={(_q, _signal) => {
          const r = region();
          const d = deferred<City[]>();
          requests.push({ region: r, d });
          return d.promise;
        }}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
      >
        <ComboboxInput aria-label="City" />
        <ComboboxContent />
      </Combobox>
    ));

    await settle();
    expect(requests[0].region).toBe("eu");
    requests[0].d.resolve([CITIES[0], CITIES[1]]);
    await settle();
    expect(itemLabels()).toEqual(["London", "Berlin"]);

    setRegion("asia");
    await settle();
    expect(requests[1].region).toBe("asia");
    expect(document.querySelector('[data-slot="combobox-list"]')?.hasAttribute("data-pending")).toBe(true);
    expect(itemLabels()).toEqual(["London", "Berlin"]);

    requests[1].d.resolve([CITIES[2]]);
    await settle();
    expect(itemLabels()).toEqual(["Tokyo"]);
  });

  it("raises zero Solid 2 dev diagnostics across load, pending, abort, error and retry", async () => {
    const found = await collectDiagnostics(async () => {
      const requests: Array<Deferred<City[]>> = [];
      let failNext = false;
      const { container } = render(() => (
        <Combobox<City>
          defaultOpen
          loadDelay={0}
          loadOptions={(_q, _signal) => {
            const d = deferred<City[]>();
            requests.push(d);
            if (failNext) {
              failNext = false;
              d.reject(new Error("boom"));
            }
            return d.promise;
          }}
          optionValue="value"
          optionTextValue="label"
          optionLabel="label"
        >
          <ComboboxInput aria-label="City" />
          <ComboboxContent />
        </Combobox>
      ));

      await settle();
      requests[0].resolve([CITIES[0], CITIES[1]]);
      await settle();

      const input = getInput(container);
      typeQuery(input, "t");
      await settle();
      typeQuery(input, "to");
      await settle();
      requests[2].resolve([CITIES[2]]);
      await settle();

      failNext = true;
      typeQuery(input, "bad");
      await settle();

      document.querySelector<HTMLButtonElement>('[data-slot="combobox-retry"]')!.click();
      await settle();
      requests[requests.length - 1].resolve([CITIES[3]]);
      await settle();

      cleanup();
    });

    expect(found.map((d) => `${d.code}: ${d.message.split("\n")[0]}`)).toEqual([]);
  });
});

describe("Combobox loadDelay", () => {
  it("asks once after a pause in typing, and at once when cleared", async () => {
    const loadOptions = vi.fn(async (q: string, _signal: AbortSignal) => CITIES.filter((c) => c.label.toLowerCase().includes(q)));
    const { container } = render(() => (
      <Combobox<City>
        defaultOpen
        loadDelay={40}
        loadOptions={loadOptions}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
      >
        <ComboboxInput aria-label="City" />
        <ComboboxContent />
      </Combobox>
    ));

    await settle();
    expect(loadOptions.mock.calls.map((c) => c[0])).toEqual([""]);

    const input = getInput(container);
    typeQuery(input, "b");
    typeQuery(input, "be");
    typeQuery(input, "ber");
    await settle();
    expect(loadOptions.mock.calls.map((c) => c[0])).toEqual([""]);

    await new Promise((r) => setTimeout(r, 60));
    await settle();
    expect(loadOptions.mock.calls.map((c) => c[0])).toEqual(["", "ber"]);
    expect(itemLabels()).toEqual(["Berlin"]);

    typeQuery(input, "");
    await settle();
    expect(loadOptions.mock.calls.map((c) => c[0])).toEqual(["", "ber", ""]);
  });
});

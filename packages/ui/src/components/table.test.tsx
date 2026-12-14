import { createSignal } from "solid-js";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, settle } from "../test/render";
import { Table, type TableColumn } from "./table";

type Trade = { id: string; symbol: string; qty: number };
const data: Trade[] = Array.from({ length: 200 }, (_, i) => ({ id: `t${i}`, symbol: `SYM${i}`, qty: i }));
const columns: TableColumn<Trade>[] = [
  { key: "symbol", header: "Symbol" },
  { key: "qty", header: "Qty", align: "right" },
];

// jsdom has no layout: give the scroll viewport (data-slot="table") a 440 × 800 box so the
// virtualizer renders the rows that fit, as in a browser.
beforeAll(() => {
  const size = (axis: "h" | "w") =>
    function (this: HTMLElement) {
      return this.dataset?.slot === "table" ? (axis === "h" ? 440 : 800) : 0;
    };
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(size("h"));
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(size("w"));
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(size("h"));
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(size("w"));
});

const rowsInView = () => [...document.querySelectorAll<HTMLElement>('[role="row"][data-row-id]')];
const row = (id: string) => document.querySelector<HTMLElement>(`[role="row"][data-row-id="${id}"]`)!;
const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

describe("Table rows with onRowClick", () => {
  it("puts exactly one row in the Tab order and names it", async () => {
    render(() => (
      <Table data={data} columns={columns} getRowId={(r) => r.id} onRowClick={() => {}} rowLabel={(ctx) => `Trade ${ctx.row.symbol}`} />
    ));
    await settle();
    const rows = rowsInView();
    expect(rows.length).toBeGreaterThan(1);
    expect(rows.filter((r) => r.tabIndex === 0).map((r) => r.dataset.rowId)).toEqual(["t0"]);
    expect(rows.every((r) => r.getAttribute("tabindex") !== null)).toBe(true);
    expect(row("t0").getAttribute("aria-label")).toBe("Trade SYM0");
    const hint = document.getElementById(row("t0").getAttribute("aria-describedby")!);
    expect(hint?.textContent).toBe("Press Enter to open");
  });

  it("activates the row with Enter and Space", async () => {
    const onRowClick = vi.fn();
    render(() => <Table data={data} columns={columns} getRowId={(r) => r.id} onRowClick={onRowClick} />);
    await settle();
    row("t0").focus();
    key(row("t0"), "Enter");
    key(row("t0"), " ");
    expect(onRowClick).toHaveBeenCalledTimes(2);
    expect(onRowClick.mock.calls[0][0].rowId).toBe("t0");
    expect(onRowClick.mock.calls[0][1]).toBeInstanceOf(KeyboardEvent);
  });

  it("moves focus between rows with the arrow keys, Home and End", async () => {
    render(() => <Table data={data} columns={columns} getRowId={(r) => r.id} onRowClick={() => {}} />);
    await settle();
    row("t0").focus();
    key(document.activeElement!, "ArrowDown");
    await settle();
    expect((document.activeElement as HTMLElement).dataset.rowId).toBe("t1");
    expect(row("t1").tabIndex).toBe(0);
    expect(row("t0").tabIndex).toBe(-1);
    key(document.activeElement!, "ArrowUp");
    await settle();
    expect((document.activeElement as HTMLElement).dataset.rowId).toBe("t0");
    key(document.activeElement!, "End");
    await settle();
    expect((document.activeElement as HTMLElement).dataset.rowId).toBe("t199");
    key(document.activeElement!, "Home");
    await settle();
    expect((document.activeElement as HTMLElement).dataset.rowId).toBe("t0");
  });

  it("leaves rows out of the Tab order without onRowClick", async () => {
    render(() => <Table data={data} columns={columns} getRowId={(r) => r.id} />);
    await settle();
    expect(rowsInView().some((r) => r.hasAttribute("tabindex"))).toBe(false);
  });
});

describe("Table focus on reused row elements (ASH-112)", () => {
  it("keeps a focused row checkbox on its row when the rows shift", async () => {
    const [rows, setRows] = createSignal(data);
    render(() => <Table data={rows()} columns={columns} getRowId={(r) => r.id} selectable />);
    await settle();
    const checkbox = row("t3").querySelector<HTMLElement>('input[type="checkbox"], [role="checkbox"]')!;
    checkbox.focus();
    expect(row("t3").contains(document.activeElement)).toBe(true);
    // Removing the first row shifts every row up one slot: the element that showed t3 now shows t4.
    setRows(data.slice(1));
    await settle();
    expect(row("t3").contains(document.activeElement)).toBe(true);
  });

  it("keeps the focused row rendered and focused when it scrolls out of view", async () => {
    render(() => <Table data={data} columns={columns} getRowId={(r) => r.id} onRowClick={() => {}} />);
    await settle();
    row("t0").focus();
    const scroller = document.querySelector<HTMLElement>('[data-slot="table"]')!;
    scroller.scrollTop = 4000;
    scroller.dispatchEvent(new Event("scroll"));
    await settle(20);
    expect(row("t0")).not.toBeNull();
    expect((document.activeElement as HTMLElement).dataset.rowId).toBe("t0");
  });
});

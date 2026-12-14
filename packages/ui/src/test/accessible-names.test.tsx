import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable } from "../components/data-table";
import { Table } from "../components/table";
import { UserMenu } from "../components/user-menu";
import { render, settle } from "./render";

// ASH-114: names must contain the visible text (WCAG 2.5.3, axe label-content-name-mismatch), and the
// table's live region must sit outside the grid.

/** A trimmed accessible-name computation: aria-labelledby, then aria-label, then visible text. */
function accessibleName(el: Element): string {
  const ids = el.getAttribute("aria-labelledby");
  if (ids) return ids.split(/\s+/).map((id) => document.getElementById(id)?.textContent?.trim() ?? "").join(" ");
  const label = el.getAttribute("aria-label");
  if (label) return label;
  const text = (n: Node): string =>
    n.nodeType === 3 ? (n.textContent ?? "") : n instanceof Element && n.getAttribute("aria-hidden") !== "true" ? [...n.childNodes].map(text).join("") : "";
  return text(el).replace(/\s+/g, " ").trim();
}
const visibleText = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim();

type Row = { id: string; name: string; status: string };
const data: Row[] = [
  { id: "1", name: "Alpha", status: "active" },
  { id: "2", name: "Beta", status: "paused" },
];
const columns = [
  { key: "name", header: "Name" },
  { key: "status", header: "Status" },
];

describe("UserMenu trigger name", () => {
  it("is the visible name and email when expanded", () => {
    const { container } = render(() => <UserMenu name="Alex Morgan" email="alex@example.com" />);
    const trigger = container.querySelector('[data-slot="user-menu"]')!;
    expect(trigger.hasAttribute("aria-label")).toBe(false);
    expect(accessibleName(trigger)).toContain("Alex Morgan");
    expect(accessibleName(trigger)).toContain("alex@example.com");
  });

  it("ignores a custom label while the name shows, since it would hide the visible text", () => {
    const { container } = render(() => <UserMenu name="Alex Morgan" aria-label="Account" />);
    expect(container.querySelector('[data-slot="user-menu"]')!.hasAttribute("aria-label")).toBe(false);
  });

  it("is a label when only the avatar shows", () => {
    for (const props of [{ variant: "compact" as const }, { collapsed: true }]) {
      const { container, dispose } = render(() => <UserMenu name="Alex Morgan" {...props} />);
      expect(container.querySelector('[data-slot="user-menu"]')!.getAttribute("aria-label")).toBe("Account menu for Alex Morgan");
      dispose();
    }
  });
});

describe("DataTable trigger names", () => {
  afterEach(() => vi.restoreAllMocks());

  it("names the collapsed filter menu by its visible text", async () => {
    // No layout in jsdom: report the facets wider than the toolbar so the filters collapse into a menu.
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(600);
    const { container } = render(() => (
      <DataTable
        aria-label="Accounts"
        data={data}
        columns={columns}
        getRowId={(r) => r.id}
        filters={[{ key: "status", label: "Status", options: [{ value: "active", label: "Active" }, { value: "paused", label: "Paused" }] }]}
      />
    ));
    await settle();
    expect(container.querySelector('[data-slot="data-table-toolbar"]')!.getAttribute("data-filters")).toBe("menu");
    const trigger = [...container.querySelectorAll("button")].find((b) => visibleText(b) === "Filter")!;
    expect(trigger).toBeDefined();
    // Nothing selected: no label, so the name is exactly the visible "Filter" (it was "Filters").
    expect(trigger.hasAttribute("aria-label")).toBe(false);
    expect(accessibleName(trigger)).toBe("Filter");
  });

  it("names the rows-per-page menu by its label and its value", async () => {
    const { container } = render(() => <DataTable aria-label="Accounts" data={data} columns={columns} getRowId={(r) => r.id} defaultPageSize={20} />);
    await settle();
    const trigger = container.querySelector('[data-slot="data-table-page-size"] button')!;
    expect(accessibleName(trigger)).toBe("Rows per page 20");
  });
});

describe("Table live region", () => {
  it("announces loading outside the grid rows", async () => {
    const { container } = render(() => <Table aria-label="Accounts" data={[]} columns={columns} getRowId={(r: Row) => r.id} loading />);
    await settle();
    expect(container.querySelector('[role="row"] [role="status"]')).toBeNull();
    expect(container.querySelector('[data-slot="table-announcer"]')!.textContent).toBe("Loading rows");
  });

  it("sits outside the grid, beside the scroller", async () => {
    const { container } = render(() => <Table aria-label="Accounts" data={data} columns={columns} getRowId={(r) => r.id} />);
    await settle();
    const announcer = container.querySelector('[data-slot="table-announcer"]')!;
    expect(announcer).not.toBeNull();
    expect(announcer.closest('[role="grid"], [role="table"]')).toBeNull();
    expect(announcer.parentElement?.dataset.slot).toBe("table-container");
  });
});

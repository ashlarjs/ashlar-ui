import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { BreadcrumbTrail, type BreadcrumbTrailItem } from "../components/breadcrumb";
import { cleanup, render } from "./render";

afterEach(cleanup);

const crumbs = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLLIElement>('[data-slot="breadcrumb-item"]'));

describe("BreadcrumbTrail", () => {
  it("keeps the crumbs that stay when the items change", () => {
    const section: BreadcrumbTrailItem = { label: "Getting started" };
    const [items, setItems] = createSignal<BreadcrumbTrailItem[]>([section, { label: "Introduction" }]);
    const { container } = render(() => <BreadcrumbTrail items={items()} />);
    const [first] = crumbs(container);
    expect(first?.textContent).toBe("Getting started");

    // A new page in the same section: a new array, the section crumb is the same object.
    setItems([section, { label: "Installation" }]);
    flush();

    const after = crumbs(container);
    expect(after[0]).toBe(first);
    expect(after[1]?.textContent).toBe("Installation");
    expect(after[1]?.querySelector('[aria-current="page"]')).not.toBeNull();
  });

  it("moves the current page when a crumb is added", () => {
    const home: BreadcrumbTrailItem = { label: "Home", href: "/" };
    const docs: BreadcrumbTrailItem = { label: "Docs", href: "/docs" };
    const [items, setItems] = createSignal<BreadcrumbTrailItem[]>([home, docs]);
    const { container } = render(() => <BreadcrumbTrail items={items()} />);
    expect(crumbs(container)[1]?.querySelector('[aria-current="page"]')).not.toBeNull();

    setItems([home, docs, { label: "Button" }]);
    flush();

    const after = crumbs(container);
    expect(after[1]?.querySelector('[aria-current="page"]')).toBeNull();
    expect(after[1]?.querySelector("a")?.getAttribute("href")).toBe("/docs");
    expect(after[2]?.querySelector('[aria-current="page"]')).not.toBeNull();
  });
});

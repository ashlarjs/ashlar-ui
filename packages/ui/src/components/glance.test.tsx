import { createSignal, flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { render, settle } from "../test/render";
import { Glance, GlanceLink, GlanceProvider, useGlance, type GlanceTarget } from "./glance";

describe("Glance", () => {
  it("renders custom SolidJS children when open and calls onExpand on rail click or Cmd+Enter", () => {
    const [open, setOpen] = createSignal(true);
    const onExpand = vi.fn();
    render(() => (
      <Glance open={open()} onOpenChange={setOpen} href="/docs/tabs" title="Tabs" onExpand={onExpand}>
        <div data-testid="custom-view">Live component view</div>
      </Glance>
    ));

    const content = document.querySelector('[data-slot="glance-content"]');
    expect(content).not.toBeNull();
    expect(content?.textContent).toContain("Tabs");
    expect(content?.textContent).toContain("Live component view");
    expect(document.querySelector('[data-slot="glance-frame"]')).toBeNull();

    const expandBtn = document.querySelector<HTMLButtonElement>('[data-slot="glance-expand"]');
    expect(expandBtn).not.toBeNull();
    expandBtn!.click();
    expect(onExpand).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", metaKey: true, bubbles: true }));
    expect(onExpand).toHaveBeenCalledTimes(2);
  });

  it("renders an iframe when href is provided without custom children", () => {
    const [open, setOpen] = createSignal(true);
    render(() => <Glance open={open()} onOpenChange={setOpen} href="/docs/button" embedHref="/docs/button?glance=1" title="Button" />);

    const frame = document.querySelector<HTMLIFrameElement>('[data-slot="glance-frame"]');
    expect(frame).not.toBeNull();
    expect(frame?.getAttribute("src")).toBe("/docs/button?glance=1");
    expect(frame?.getAttribute("title")).toBe("Button");
  });

  it("intercepts Alt+Click on plain links inside GlanceProvider without hijacking normal clicks", async () => {
    let expanded: GlanceTarget | undefined;
    const { container } = render(() => (
      <GlanceProvider
        resolve={(t) => ({
          ...t,
          render: () => <p data-testid="resolved">Glanced {t.href}</p>,
        })}
        onExpand={(t) => {
          expanded = t;
        }}
      >
        <a href="/docs/dialog" onClick={(e) => e.preventDefault()}>
          Dialog
        </a>
      </GlanceProvider>
    ));

    const link = container.querySelector("a")!;

    // Plain click does not open Glance.
    link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    flush();
    expect(document.querySelector('[data-testid="resolved"]')).toBeNull();

    // Alt+Click opens Glance with resolved content.
    link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, altKey: true }));
    await settle();
    expect(document.querySelector('[data-testid="resolved"]')?.textContent).toBe("Glanced /docs/dialog");

    // Expanding passes the target and closes Glance.
    document.querySelector<HTMLButtonElement>('[data-slot="glance-expand"]')!.click();
    await settle();
    expect(expanded?.href).toBe("/docs/dialog");
  });

  it("supports direct single-click GlanceLink and imperative useGlance()", async () => {
    let api!: ReturnType<typeof useGlance>;
    function Probe() {
      api = useGlance();
      return null;
    }

    const { container } = render(() => (
      <GlanceProvider>
        <Probe />
        <GlanceLink
          href="/docs/progress"
          trigger="click"
          glanceTitle="Progress"
          render={() => <div data-testid="peek-progress">Progress preview</div>}
        >
          Peek Progress
        </GlanceLink>
      </GlanceProvider>
    ));

    const link = container.querySelector<HTMLAnchorElement>('[data-slot="glance-link"]')!;
    link.click();
    await settle();
    expect(api.isOpen()).toBe(true);
    expect(document.querySelector('[data-testid="peek-progress"]')?.textContent).toBe("Progress preview");

    api.close();
    await settle();
    expect(api.isOpen()).toBe(false);
  });
});

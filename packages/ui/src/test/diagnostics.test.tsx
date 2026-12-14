import { createMemo, createSignal, Loading } from "solid-js";
import { describe, expect, it } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../components/dialog";
import { SegmentedControl } from "../components/segmented-control";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/tooltip";
import { collectDiagnostics } from "./diagnostics";
import { render, settle } from "./render";

const codes = (d: { code: string }[]) => d.map((x) => x.code);

// ASH-106: interactions the demos test can't reach by mounting alone.
describe("collectDiagnostics", () => {
  it("doesn't report CPU-time budgets, which depend on the machine's load", async () => {
    const found = await collectDiagnostics(async () => {
      const [n, setN] = createSignal(0);
      // A memo that takes ~15ms a run: over HOT_SCOPE_TIME's 8ms budget on any machine.
      render(() => {
        const slow = createMemo(() => {
          const end = performance.now() + 15;
          while (performance.now() < end);
          return n();
        });
        return <p>{slow()}</p>;
      });
      for (let i = 1; i <= 3; i++) {
        setN(i);
        await settle();
      }
    });
    expect(codes(found).filter((c) => c === "HOT_SCOPE_TIME" || c === "WASTED_RECOMPUTE")).toEqual([]);
  });
});

describe("Solid diagnostics during interaction", () => {
  it("SegmentedControl moves its thumb without an untracked read", async () => {
    const found = await collectDiagnostics(async () => {
      const [value, setValue] = createSignal("day");
      render(() => (
        <SegmentedControl
          ariaLabel="Range"
          value={value()}
          onChange={setValue}
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
          ]}
        />
      ));
      await settle(20);
      setValue("week");
      await settle(20);
    });
    expect(codes(found)).toEqual([]);
  });

  it("Dialog opens and closes without an effect relay tear", async () => {
    const found = await collectDiagnostics(async () => {
      const [open, setOpen] = createSignal(false);
      render(() => (
        <Dialog open={open()} onOpenChange={setOpen}>
          <DialogContent>
            <DialogTitle>Import trades</DialogTitle>
          </DialogContent>
        </Dialog>
      ));
      for (let i = 0; i < 3; i++) {
        setOpen(true);
        await settle(30);
        setOpen(false);
        await settle(80);
      }
    });
    expect(codes(found)).toEqual([]);
  });

  it("keeps a closing Dialog mounted in the same flush", async () => {
    const [open, setOpen] = createSignal(true);
    render(() => (
      <Dialog open={open()} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Import trades</DialogTitle>
        </DialogContent>
      </Dialog>
    ));
    await settle(30);
    setOpen(false);
    await settle();
    // Held through its exit, marked closed: never unmounted for a frame first.
    expect(document.querySelector('[data-slot="dialog-content"]')?.hasAttribute("data-closed")).toBe(true);
  });

  it("Tooltip closes at once when its click also starts async work", async () => {
    let closedDuringWait: boolean | undefined;
    // The page loads when the test releases it, not after a timer, so a slow machine can't reorder
    // the click and the load.
    const pending: Array<() => void> = [];
    const release = () => pending.splice(0).forEach((r) => r());
    const found = await collectDiagnostics(async () => {
      const [page, setPage] = createSignal(1);
      const data = createMemo(async () => {
        const p = page();
        await new Promise<void>((r) => pending.push(r));
        return `Page ${p}`;
      });
      render(() => (
        <div>
          <Loading fallback="Loading">
            <p>{data()}</p>
          </Loading>
          <Tooltip delay={0} defaultOpen>
            <TooltipTrigger onClick={() => setPage((n) => n + 1)}>Next</TooltipTrigger>
            <TooltipContent>Next page</TooltipContent>
          </Tooltip>
        </div>
      ));
      await settle();
      release();
      await settle();
      expect(document.body.textContent).toContain("Page 1");
      const trigger = document.querySelector("button")!;
      trigger.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "mouse" }));
      trigger.click();
      await settle();
      const content = document.querySelector('[data-slot="tooltip-content"]');
      closedDuringWait = !content || content.hasAttribute("data-closed");
      // Hold the next page past the hold-warning threshold (200ms), as a slow request would; a loaded
      // machine only makes the hold longer, never shorter.
      await settle(250);
      release();
      await settle();
      expect(document.body.textContent).toContain("Page 2");
    });
    expect(closedDuringWait).toBe(true);
    expect(codes(found)).toEqual([]);
  });
});

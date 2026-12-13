import { createMemo, createSignal, Loading } from "solid-js";
import { describe, expect, it } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../components/dialog";
import { SegmentedControl } from "../components/segmented-control";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/tooltip";
import { collectDiagnostics } from "./diagnostics";
import { render, settle } from "./render";

const codes = (d: { code: string }[]) => d.map((x) => x.code);

// ASH-106: interactions the demos test can't reach by mounting alone.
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
    const found = await collectDiagnostics(async () => {
      const [page, setPage] = createSignal(1);
      const data = createMemo(async () => {
        const p = page();
        await new Promise((r) => setTimeout(r, 300));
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
      await settle(400);
      const trigger = document.querySelector("button")!;
      trigger.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "mouse" }));
      trigger.click();
      await settle(50);
      const content = document.querySelector('[data-slot="tooltip-content"]');
      closedDuringWait = !content || content.hasAttribute("data-closed");
      await settle(400);
    });
    expect(closedDuringWait).toBe(true);
    expect(codes(found)).toEqual([]);
  });
});

import { createSignal, flush } from "solid-js";
import { expect, it, vi } from "vitest";
import { render } from "../test/render";
import { ModelUsage } from "./model-usage";
import { CostWaterfall } from "./cost-waterfall";
import { PromptLibrary } from "./prompt-library";
import { AgentLedger } from "./agent-ledger";
import { StepperForm } from "./stepper-form";
import { CriticalPath } from "./critical-path";
import { layoutNetwork } from "../lib/network-diagram";

function click(root: HTMLElement, label: string) {
  const el = Array.from(root.querySelectorAll("button")).find((b) =>
    b.textContent?.includes(label),
  );
  expect(el).toBeDefined();
  el!.click();
  flush();
}

it("groups usage by model, sums duplicates and switches metric", () => {
  const entry = { group: "Vision", model: "Alpha", tokens: 17, calls: 2, spend: 1 };
  const { container: c } = render(() => (
    <ModelUsage
      rows={[entry, entry, { ...entry, model: "Beta", tokens: 3 }]}
      format={String}
      labels={{ title: "Usage", calls: "Calls", tokens: "Tokens", spend: "Spend" }}
    />
  ));
  click(c, "Vision");
  expect(c.textContent).toContain("Alpha4");
  click(c, "Tokens");
  expect(c.textContent).toContain("Alpha34");
  expect(c.textContent).toContain("Beta3");
  click(c, "Spend");
  expect(c.textContent).toContain("Alpha2");
});
it("omits invalid costs and renders zero totals without invalid widths", () => {
  const [amount, set] = createSignal(0);
  const { container: c } = render(() => (
    <CostWaterfall
      title="Costs"
      items={[
        { id: "x", label: "First", amount: amount() },
        { id: "y", label: "Invalid", amount: NaN },
      ]}
      format={(n) => n + " units"}
    />
  ));
  expect(c.innerHTML).not.toMatch(/NaN|Infinity|Invalid/);
  expect(c.textContent).toContain("0 units");
  set(100);
  flush();
  expect(c.innerHTML).toContain("100%");
});
it("requires every variable and checks the length after expanding repeated fields", () => {
  const [word, set] = createSignal("");
  const use = vi.fn();
  const { container: c } = render(() => (
    <PromptLibrary
      templates={[{ id: "a", title: "Draft", body: "{x} {x}" }]}
      selectedId="a"
      values={{ x: word() }}
      maxLength={5}
      onUse={use}
      onSelectTemplate={() => {}}
      onValueChange={() => {}}
      onResetValues={() => {}}
      labels={{
        searchPlaceholder: "Find",
        emptyTemplates: "None",
        fillHeading: "Fill",
        assembledHeading: "Preview",
        progress: String,
        ready: "Ready",
        usePrompt: "Insert",
        reset: "Reset",
        variableInputLabel: String,
        varCount: String,
      }}
    />
  ));
  click(c, "Insert");
  set("aaa");
  flush();
  click(c, "Insert");
  expect(use).not.toHaveBeenCalled();
  set("香港");
  flush();
  click(c, "Insert");
  expect(use.mock.calls[0][0]).toBe("香港 香港");
});
it("revalidates previous steps before finishing", () => {
  let invalid = false;
  const done = vi.fn();
  const { container: c } = render(() => (
    <StepperForm
      title="Setup"
      steps={[
        {
          id: "a",
          label: "Name",
          content: () => "A",
          validate: () => (invalid ? "Required" : undefined),
        },
        { id: "b", label: "Review", content: () => "B" },
      ]}
      next="Continue"
      back="Back"
      finish="Finish"
      onFinish={done}
    />
  ));
  click(c, "Continue");
  invalid = true;
  click(c, "Finish");
  expect(c.textContent).toContain("Required");
  expect(done).not.toHaveBeenCalled();
  invalid = false;
  click(c, "Continue");
  click(c, "Finish");
  expect(done).toHaveBeenCalledOnce();
});
it("prevents undo of a prerequisite", () => {
  const undo = vi.fn();
  const { container: c } = render(() => (
    <AgentLedger
      title="Changes"
      undo="Undo"
      blocked="Blocked"
      onUndo={undo}
      changes={[
        { id: "a", label: "A", detail: "", requires: [] },
        { id: "b", label: "B", detail: "", requires: ["a"] },
      ]}
    />
  ));
  click(c, "Blocked");
  expect(undo).not.toHaveBeenCalled();
  click(c, "Undo");
  expect(undo).toHaveBeenCalledWith("b");
});
it("delays a dependent span and recalculates after a duration change", () => {
  const { container: c } = render(() => (
    <CriticalPath
      title="Path"
      spans={[
        { id: "a", label: "Read", start: 0, duration: 4 },
        { id: "b", label: "Write", start: 1, duration: 3, parents: ["a"] },
      ]}
      format={(n) => n + "s"}
      reset="Reset"
    />
  ));
  expect(c.textContent).toContain("7s");
  click(c, "Read");
  const range = c.querySelector("input")!;
  range.value = "6";
  range.dispatchEvent(new Event("input", { bubbles: true }));
  flush();
  expect(c.textContent).toContain("9s");
  click(c, "Reset");
  expect(c.textContent).toContain("7s");
});
it("keeps back edges and ignores endpoints that are missing", () => {
  const diagram = layoutNetwork(
    [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ],
    [
      { from: "a", to: "b" },
      { from: "b", to: "a" },
      { from: "b", to: "missing" },
    ],
    "columns",
  );
  expect(diagram.links).toHaveLength(2);
  for (const link of diagram.links) expect(link.path).not.toMatch(/NaN|Infinity/);
});

import { UsageMeter } from "./usage-meter";

it("shows a breakdown and updates the plan action at the warning threshold", () => {
  const [value, set] = createSignal(50);
  const { container } = render(() => (
    <UsageMeter
      label="Credits"
      value={value()}
      segments={[{ label: "Imports", value: value() }]}
      history={{ label: "Daily", values: [0, 0, 0] }}
      action={(level) => <button type="button">{level}</button>}
    />
  ));
  expect(container.textContent).toContain("Imports");
  expect(container.querySelector("polyline")?.getAttribute("points")).not.toContain("NaN");
  expect(container.querySelector("button")?.textContent).toBe("ok");
  set(80);
  flush();
  expect(container.querySelector("button")?.textContent).toBe("warn");
  set(95);
  flush();
  expect(container.querySelector("button")?.textContent).toBe("danger");
});

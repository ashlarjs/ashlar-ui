import { createSignal, flush } from "solid-js";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render } from "../test/render";
import { AgentPlan, type AgentPlanStep } from "./agent-plan";
import { AgentSteering } from "./agent-steering";
import { ApprovalGates, type ApprovalGateItem } from "./approval-gates";
import { AutonomyDial, type AutonomyLevel } from "./autonomy-dial";
import { DecisionCard, type DecisionCardDecision } from "./decision-card";
import { RunControls } from "./run-controls";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const named = (root: ParentNode, label: string) =>
  [...root.querySelectorAll("button")].filter(
    (b) => !b.closest("[inert]") && (b.textContent ?? "").includes(label),
  );
function press(root: ParentNode, label: string) {
  const [b] = named(root, label);
  expect(b, label).toBeDefined();
  b.click();
  flush();
}
function type(el: Element, value: string) {
  (el as HTMLInputElement).value = value;
  el.dispatchEvent(new InputEvent("input", { bubbles: true }));
  flush();
}
function key(el: Element, k: string, init: KeyboardEventInit = {}) {
  el.dispatchEvent(
    new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }),
  );
  flush();
}
/** A Proxy that answers every label with its own key, for components with long label lists. */
const labels = <T,>(extra: object = {}) =>
  new Proxy(extra, {
    get: (t, k) => (k in t ? Reflect.get(t, k) : String(k)),
  }) as T;

const gate = (id: string): ApprovalGateItem => ({
  id,
  tool: "write",
  title: "Request " + id,
  risk: "low",
  status: "pending",
  kind: "args",
  args: [{ key: "path", value: "/tmp/" + id }],
});
it("approval gates act on the first request and drop an edit when it is decided elsewhere", () => {
  const [items, set] = createSignal([gate("a"), gate("b")]);
  const onApprove = vi.fn(),
    onReject = vi.fn(),
    onChange = vi.fn();
  const { container: c } = render(() => (
    <ApprovalGates
      runLabel="Run"
      items={items()}
      labels={labels({
        queueCount: (n: number, total: number) => `${n} of ${total}`,
        risk: labels(),
        status: labels(),
      })}
      onApprove={onApprove}
      onReject={onReject}
      onChange={onChange}
    />
  ));
  expect(c.textContent).toContain("2 of 2");
  expect(named(c, "approve")).toHaveLength(1);
  press(c, "approve");
  expect(onApprove).toHaveBeenCalledExactlyOnceWith("a");
  press(c, "change");
  type(c.querySelector("input")!, "/tmp/safe");
  press(c, "applyChange");
  expect(onChange).toHaveBeenCalledExactlyOnceWith("a", { args: { path: "/tmp/safe" } });

  press(c, "change");
  expect(c.querySelector("input")).not.toBeNull();
  set([{ ...gate("a"), status: "approved" }, gate("b")]);
  flush();
  set([gate("a"), gate("b")]);
  flush();
  expect(c.querySelector("input")).toBeNull();
  press(c, "reject");
  expect(onReject).toHaveBeenCalledExactlyOnceWith("a");
});

function decision(extra: Partial<Parameters<typeof DecisionCard>[0]> = {}) {
  const calls = {
    onSelect: vi.fn(),
    onCustomChange: vi.fn(),
    onApprove: vi.fn(),
    onDecline: vi.fn(),
    onSubmitCustom: vi.fn(),
  };
  const [made, setMade] = createSignal<DecisionCardDecision | null>(null);
  const { container } = render(() => (
    <DecisionCard
      question="Ship?"
      options={[
        { id: "yes", label: "Now" },
        { id: "no", label: "Later" },
      ]}
      decision={made()}
      labels={labels()}
      {...calls}
      {...extra}
    />
  ));
  return { container, setMade, root: container.querySelector("section")!, ...calls };
}
it("decision card needs a choice before it can be approved", () => {
  const none = decision();
  expect(named(none.container, "approve")[0].disabled).toBe(true);
  const chosen = decision({ selectedId: "no" });
  press(chosen.container, "approve");
  expect(chosen.onApprove).toHaveBeenCalledExactlyOnceWith("no");
});
it("decision card answers number, arrow and Escape keys until it is decided", () => {
  const d = decision({ selectedId: "no" });
  key(d.root, "1");
  expect(d.onSelect).toHaveBeenLastCalledWith("yes");
  key(d.root, "ArrowDown");
  expect(d.onSelect).toHaveBeenLastCalledWith("yes");
  key(d.root, "Escape");
  expect(d.onDecline).toHaveBeenCalledTimes(1);
  d.setMade({ status: "declined" });
  flush();
  key(d.root, "1");
  key(d.root, "Escape");
  expect(d.onSelect).toHaveBeenCalledTimes(2);
  expect(d.onDecline).toHaveBeenCalledTimes(1);
});
it("a disabled decision card ignores clicks and keys", () => {
  const d = decision({ selectedId: "no", disabled: true });
  expect([...d.container.querySelectorAll("button")].every((b) => b.disabled)).toBe(true);
  key(d.root, "1");
  key(d.root, "Escape");
  expect(d.onSelect).not.toHaveBeenCalled();
  expect(d.onDecline).not.toHaveBeenCalled();
});

it("steering trims notes, queues them and can interrupt without one", () => {
  const onQueueNote = vi.fn(),
    onInterrupt = vi.fn();
  const { container: c } = render(() => (
    <AgentSteering
      status="working"
      plan={[]}
      queue={[]}
      onQueueNote={onQueueNote}
      onInterrupt={onInterrupt}
    />
  ));
  const input = c.querySelector("input")!;
  expect(named(c, "Queue next")[0].disabled).toBe(true);
  type(input, "  slower  ");
  c.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  flush();
  expect(onQueueNote).toHaveBeenCalledExactlyOnceWith("slower");
  expect(input.value).toBe("");
  press(c, "Interrupt now");
  expect(onInterrupt).toHaveBeenCalledExactlyOnceWith(undefined);
});

it("run controls send, steer or stop depending on the run's state", () => {
  const [status, setStatus] = createSignal<"idle" | "running" | "failed">("idle");
  const [draft, setDraft] = createSignal(" ");
  const f = {
    onSend: vi.fn(),
    onSteer: vi.fn(),
    onStop: vi.fn(),
    onQueue: vi.fn(),
    onRetry: vi.fn(),
  };
  const { container: c } = render(() => (
    <RunControls
      status={status()}
      mode="chat"
      draft={draft()}
      queue={[]}
      onModeChange={() => {}}
      onDraftChange={setDraft}
      onResume={() => {}}
      labels={labels({ status: labels() })}
      {...f}
    />
  ));
  const box = c.querySelector("textarea")!;
  key(box, "Enter");
  expect(f.onSend).not.toHaveBeenCalled();
  setDraft(" hello ");
  flush();
  key(box, "Enter", { shiftKey: true });
  expect(f.onSend).not.toHaveBeenCalled();
  key(box, "Enter");
  expect(f.onSend).toHaveBeenCalledExactlyOnceWith("hello");
  setStatus("running");
  flush();
  key(box, "Escape");
  expect(f.onStop).not.toHaveBeenCalled();
  press(c, "queue");
  expect(f.onQueue).toHaveBeenCalledExactlyOnceWith("hello");
  setDraft("");
  flush();
  key(box, "Escape");
  expect(f.onStop).toHaveBeenCalledTimes(1);
  setStatus("failed");
  flush();
  press(c, "retry");
  expect(f.onRetry).toHaveBeenCalledTimes(1);
});

it("autonomy dial never counts a locked action as automatic and stays within its range", () => {
  const [level, setLevel] = createSignal<AutonomyLevel>(2);
  const onChangeLevel = vi.fn((n: AutonomyLevel) => setLevel(n));
  const { container: c } = render(() => (
    <AutonomyDial
      level={level()}
      stops={[0, 1, 2].map((n) => ({
        level: n as AutonomyLevel,
        label: "Level " + n,
        description: "",
      }))}
      actions={[
        { id: "a", label: "Read", minLevel: 0, locked: false },
        { id: "b", label: "Pay", minLevel: 0, locked: true },
      ]}
      labels={labels()}
      onChangeLevel={onChangeLevel}
      onToggleLock={() => {}}
    />
  ));
  expect(c.textContent).toContain("alwaysAsksBadge");
  const radio = c.querySelector("[role=radio], input[type=radio]")!;
  key(radio, "ArrowRight");
  expect(onChangeLevel).toHaveBeenLastCalledWith(2);
  key(radio, "Home");
  key(radio, "ArrowLeft");
  expect(onChangeLevel).toHaveBeenLastCalledWith(0);
});

it("agent plan starts its clock when a step begins after mount", () => {
  vi.setSystemTime(10_000);
  const step: AgentPlanStep = { id: "a", title: "Build", status: "pending" };
  const [steps, set] = createSignal([step]);
  const { container: c } = render(() => <AgentPlan phase="running" steps={steps()} />);
  set([{ ...step, status: "running", startedAt: 10_000 }]);
  flush();
  const before = c.textContent;
  vi.advanceTimersByTime(65_000);
  flush();
  expect(c.textContent).not.toBe(before);
});

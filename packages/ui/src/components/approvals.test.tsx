import { createSignal, flush } from "solid-js";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render } from "../test/render";
import { ApprovalCard, type ApprovalStatus } from "./approval-card";
import { PermissionRequest, type PermissionStatus } from "./permission-request";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const press = (root: ParentNode, label: string) => {
  const b = [...root.querySelectorAll("button")].find((el) =>
    (el.getAttribute("aria-label") ?? el.textContent ?? "").includes(label),
  );
  expect(b, label).toBeDefined();
  b!.click();
  flush();
};
const tick = (ms: number) => {
  vi.advanceTimersByTime(ms);
  flush();
};
const cardLabels = {
  approve: "Approve",
  deny: "Deny",
  approveShortcut: "A",
  denyShortcut: "D",
  risk: { low: "Low", medium: "Medium", high: "High" },
  status: { approved: "Approved", denied: "Denied", "timed-out": "Timed out" },
  paused: "Paused",
  pause: "Pause",
  resume: "Resume",
  secondsSuffix: "s",
  showCode: "Show code",
  hideCode: "Hide code",
};
function card(extra: Partial<Parameters<typeof ApprovalCard>[0]> = {}) {
  const onApprove = vi.fn(),
    onDeny = vi.fn();
  const [status, setStatus] = createSignal<ApprovalStatus>("pending");
  const { container } = render(() => (
    <ApprovalCard
      id="x"
      agent="Agent"
      action="Delete file"
      risk="high"
      status={status()}
      preview={[]}
      labels={cardLabels}
      timeoutSeconds={2}
      onApprove={onApprove}
      onDeny={onDeny}
      {...extra}
    />
  ));
  return { container, onApprove, onDeny, setStatus };
}

it("denies an unanswered request when time runs out", () => {
  const { onApprove, onDeny } = card();
  tick(1900);
  expect(onDeny).not.toHaveBeenCalled();
  tick(200);
  expect(onDeny).toHaveBeenCalledExactlyOnceWith("x");
  expect(onApprove).not.toHaveBeenCalled();
});
it("stops the countdown while paused and continues after resume", () => {
  const { container, onDeny } = card();
  press(container, "Pause");
  tick(10_000);
  expect(onDeny).not.toHaveBeenCalled();
  press(container, "Resume");
  tick(2100);
  expect(onDeny).toHaveBeenCalledTimes(1);
});
it("does not time out after an answer, and restarts when reopened", () => {
  const { container, onDeny, setStatus } = card();
  tick(1000);
  setStatus("approved");
  flush();
  tick(10_000);
  expect(onDeny).not.toHaveBeenCalled();
  setStatus("pending");
  flush();
  expect(container.textContent).toContain("2s");
  tick(1900);
  expect(onDeny).not.toHaveBeenCalled();
  tick(200);
  expect(onDeny).toHaveBeenCalledTimes(1);
});
it("answers shortcuts only while pending, and takes resolved actions out of reach", () => {
  const { container, onApprove, setStatus } = card({ timeoutSeconds: 0 });
  const root = container.querySelector("section")!;
  const key = (init: KeyboardEventInit) =>
    root.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, ...init }));
  key({ key: "a", metaKey: true });
  expect(onApprove).not.toHaveBeenCalled();
  key({ key: "a" });
  expect(onApprove).toHaveBeenCalledTimes(1);
  setStatus("approved");
  flush();
  key({ key: "a" });
  expect(onApprove).toHaveBeenCalledTimes(1);
  const approve = [...container.querySelectorAll("button")].find((b) =>
    b.textContent?.includes("Approve"),
  )!;
  expect(approve.closest("[inert]")).not.toBeNull();
});
it("listens for global shortcuts only while the card is pending", () => {
  const { onDeny, setStatus } = card({ globalShortcuts: true, timeoutSeconds: 0 });
  setStatus("denied");
  flush();
  setStatus("pending");
  flush();
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "d" }));
  expect(onDeny).toHaveBeenCalledTimes(1);
});

it("counts down a one-hour grant that is given after mount", () => {
  vi.setSystemTime(0);
  const [status, setStatus] = createSignal<PermissionStatus>("pending");
  const onAllow = vi.fn(() => setStatus("granted"));
  const { container } = render(() => (
    <PermissionRequest
      id="p"
      agent="Agent"
      right="Read files"
      reason="Needed"
      effects={[]}
      status={status()}
      grant="hour"
      expiresAt={120_000}
      onAllow={onAllow}
      onDeny={() => {}}
      onRevoke={() => {}}
      labels={{
        who: "Who",
        why: "Why",
        whatHappens: "Effects",
        allowOnce: "Once",
        allowHour: "For an hour",
        allowAlways: "Always",
        deny: "Deny",
        revoke: "Revoke",
        reopen: "Reopen",
        showDetails: "Details",
        hideDetails: "Hide",
        denied: "Denied",
        expired: "Expired",
        grants: { once: "Allowed once", hour: "Allowed for an hour", always: "Always allowed" },
        remainingMinutes: (n) => n + " min left",
      }}
    />
  ));
  press(container, "For an hour");
  expect(onAllow).toHaveBeenCalledWith("p", "hour");
  expect(container.textContent).toContain("2 min left");
  tick(61_000);
  expect(container.textContent).toContain("1 min left");
  tick(60_000);
  expect(container.textContent).toContain("Expired");
});

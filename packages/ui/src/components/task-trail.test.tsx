import { createSignal, flush } from "solid-js";
import { expect, it, vi } from "vitest";
import { render, settle } from "../test/render";
import { TaskTrail } from "./task-trail";

it("keeps the active step and focus when repeated steps arrive", async () => {
  const [steps, setSteps] = createSignal<string[]>([]);
  const { container } = render(() => <TaskTrail steps={steps()} count="1 / 2" />);
  expect(container.querySelector("button")).toBeNull();
  setSteps(["Draft", "Check"]);
  flush();
  const button = container.querySelector("button")!;
  expect(button.getAttribute("aria-expanded")).toBe("false");
  expect(container.querySelector("time")).toBeNull();
  button.focus();
  button.click();
  await settle();
  setSteps(["Draft", "Check", "Repair", "Check"]);
  flush();
  expect(document.activeElement).toBe(button);
  expect(button.getAttribute("aria-expanded")).toBe("true");
  expect(container.querySelectorAll("li")).toHaveLength(4);
  expect(container.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
  expect(container.querySelector("li:last-child")?.textContent).toBe("Check");
  expect(button.textContent).toContain("1 / 2");
  const status = container.querySelector('[role="status"]')!;
  expect(status.textContent).toBe("Check, 1 / 2");
  expect(button.contains(status)).toBe(false);
});

it("keeps elapsed time outside announcements and releases the interval", () => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  try {
    const [steps, setSteps] = createSignal(["Check"]);
    const start = Date.now() - 59000;
    const { container } = render(() => <TaskTrail steps={steps()} startedAt={start} />);
    expect(container.querySelector('[role="status"]')?.textContent).toBe("Check");
    vi.advanceTimersByTime(1000);
    flush();
    expect(container.querySelector("time")?.textContent).toBe("1:00");
    setSteps([]);
    flush();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});

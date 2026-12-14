import { Loading, action, createMemo, createOptimistic, refresh } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StatefulButton } from "../components/button-stateful";
import { cleanup, render, settle } from "./render";

/*
 * StatefulButton with `action`: loading comes from an optimistic value that reverts when the work
 * settles, and a Solid action passed in joins the same transaction, so its optimistic writes roll
 * back on failure.
 */
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const button = (c: HTMLElement) => c.querySelector<HTMLButtonElement>("[data-slot=button-stateful]")!;

afterEach(cleanup);

describe("StatefulButton action", () => {
  it("shows loading until the work resolves, then success, then idle", async () => {
    const work = vi.fn(() => wait(20));
    const { container } = render(() => (
      <StatefulButton action={work} resetAfter={30}>
        Save
      </StatefulButton>
    ));
    button(container).click();
    await settle();
    expect(button(container).dataset.state).toBe("loading");
    expect(button(container).getAttribute("aria-busy")).toBe("true");

    button(container).click(); // ignored while loading
    await settle(30);
    expect(work).toHaveBeenCalledTimes(1);
    expect(button(container).dataset.state).toBe("success");

    await settle(40);
    expect(button(container).dataset.state).toBe("idle");
  });

  it("shows the error face and calls onError when the work rejects", async () => {
    const onError = vi.fn();
    const { container } = render(() => (
      <StatefulButton action={() => wait(10).then(() => Promise.reject(new Error("nope")))} onError={onError}>
        Save
      </StatefulButton>
    ));
    button(container).click();
    await settle(30);
    expect(button(container).dataset.state).toBe("error");
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: "nope" }));
  });

  it("rolls back a nested action's optimistic write when it fails", async () => {
    let refuse = true;
    let server = "draft";
    const { container } = render(() => {
      const saved = createMemo(async () => {
        await wait(1);
        return server;
      });
      const [title, setTitle] = createOptimistic(() => saved());
      const publish = action(function* () {
        setTitle("final");
        yield wait(20).then(() => {
          if (refuse) throw new Error("refused");
          server = "final";
        });
        refresh(saved);
      });
      return (
        <Loading>
          <p data-testid="title">{title()}</p>
          <StatefulButton action={() => publish()}>Publish</StatefulButton>
        </Loading>
      );
    });
    const title = () => container.querySelector("[data-testid=title]")!.textContent;
    await settle(10);
    expect(title()).toBe("draft");

    button(container).click();
    await settle();
    expect(title()).toBe("final");
    await settle(40);
    expect(title()).toBe("draft");
    expect(button(container).dataset.state).toBe("error");

    refuse = false;
    await settle(1700);
    button(container).click();
    await settle(50);
    expect(title()).toBe("final");
    expect(button(container).dataset.state).toBe("success");
  });

  it("lets `state` override the action", async () => {
    const { container } = render(() => (
      <StatefulButton state="success" action={() => wait(10)}>
        Save
      </StatefulButton>
    ));
    expect(button(container).dataset.state).toBe("success");
  });
});

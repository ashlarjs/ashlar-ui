import { createSignal, flush } from "solid-js";
import { expect, it } from "vitest";
import { render } from "../test/render";
import { diffText, InlineDiff } from "./inline-diff";
import { ExtractionField } from "./extraction-field";
import { LocaleProvider } from "./locale-provider";

const labels = {
  removed: "Removed", added: "Added", restore: "Restore", tooLong: "Too long", undo: "Undo", changes: "Compare",
};

it("preserves exact source text and offsets, including duplicates and deletions", () => {
  for (const [a, b] of [
    ["", "新增"], ["刪除", ""], ["same", "same"], ["a a a", "a b a c"],
    ["\r\n  <em>1</em>", "\n  <em>2</em>"], ["👩‍🏫教學", "👨‍🏫教學"], ["甲".repeat(1200), "乙".repeat(1200)],
  ]) {
    const parts = diffText(a, b);
    expect(parts.map(p => p.before).join("")).toBe(a);
    expect(parts.map(p => p.after).join("")).toBe(b);
    let restored = b;
    for (const part of parts.reverse()) {
      expect(b.slice(part.start, part.start + part.after.length)).toBe(part.after);
      restored = restored.slice(0, part.start) + part.before + restored.slice(part.start + part.after.length);
    }
    expect(restored).toBe(a);
  }
});

it("does not split formulae across independently restorable changes", () => {
  for (const [open, close] of [["\\(", "\\)"], ["\\[", "\\]"], ["$$", "$$"], ["$", "$"]]) {
    const before = open + "x+3=7" + close, after = open + "x+5=9" + close;
    expect(diffText("已知" + before + "。", "已知" + after + "。")[1]).toEqual({ before, after, start: 2 });
  }
});

it("selects the intended occurrence and blocks overlength restores", () => {
  let result = "";
  const { container } = render(() => <InlineDiff original="yellow red green" value="x red x" maxLength={11} labels={labels} onChange={v => { result = v; }} />);
  const restore = container.querySelector<HTMLButtonElement>("[data-restore]")!;
  expect(restore.disabled).toBe(true);
  container.querySelectorAll<HTMLButtonElement>("[aria-pressed]")[1].click();
  flush();
  restore.click();
  expect(result).toBe("x red green");
});

it("returns the field reference, restores a transcription, and clears undo on typing", () => {
  const [value, change] = createSignal("<img src=x>");
  let target: HTMLTextAreaElement | undefined;
  const { container } = render(() => <ExtractionField label="Question" source="p. 1" original="old" value={value()} labels={labels} onChange={change} onSource={field => { target = field; }} />);
  const click = (attr: string) => {
    container.querySelector<HTMLButtonElement>("[" + attr + "]")!.click();
    flush();
  };
  click("data-source");
  expect(target).toBe(container.querySelector("textarea"));
  click("data-review-toggle");
  expect(container.querySelector("img")).toBeNull();
  click("data-restore");
  expect(value()).toBe("old");
  click("data-revert-undo");
  expect(value()).toBe("<img src=x>");
  click("data-restore");
  target!.value = "new";
  target!.dispatchEvent(new Event("input", { bubbles: true }));
  flush();
  expect(value()).toBe("new");
  expect(container.querySelector("[data-revert-undo]")).toBeNull();
});

it("marks changed line breaks and uses the provider's words", () => {
  const { container } = render(() => (
    <LocaleProvider messages={{ inlineDiff: { restore: "Put back" } }}>
      <InlineDiff class="mt-4" original={"one\ntwo"} value="one two" onChange={() => {}} />
    </LocaleProvider>
  ));
  expect(container.querySelector("del")?.textContent).toBe("Removed ↵\n");
  expect(container.querySelector("[data-restore]")?.textContent).toBe("Put back");
  expect(container.querySelector('[data-slot="inline-diff"]')?.classList).toContain("mt-4");
});

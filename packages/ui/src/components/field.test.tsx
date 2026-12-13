import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, settle } from "../test/render";
import { Field, FieldError, FieldLabel } from "./field";
import { Input } from "./input";

afterEach(cleanup);

const error = () => document.querySelector<HTMLElement>('[data-slot="field-error"]');
const input = () => document.querySelector<HTMLInputElement>("input")!;

describe("FieldError", () => {
  it("renders only while its field is invalid", async () => {
    const [invalid, setInvalid] = createSignal(false);
    render(() => (
      <Field invalid={invalid()}>
        <FieldLabel>Email</FieldLabel>
        <Input />
        <FieldError>Enter a valid email.</FieldError>
      </Field>
    ));
    await settle();
    expect(error()).toBeNull();
    expect(input().getAttribute("aria-describedby") ?? "").not.toContain("error");

    setInvalid(true);
    await settle();
    expect(error()?.textContent).toBe("Enter a valid email.");
    expect(input().getAttribute("aria-describedby")).toContain(error()!.id);

    setInvalid(false);
    await settle();
    expect(error()).toBeNull();
  });

  it("renders nothing without a message, even when invalid", async () => {
    render(() => (
      <Field invalid>
        <Input />
        <FieldError>{""}</FieldError>
      </Field>
    ));
    await settle();
    expect(error()).toBeNull();
  });

  it("shows its message when used outside a Field", async () => {
    render(() => <FieldError>Something went wrong.</FieldError>);
    await settle();
    expect(error()?.textContent).toBe("Something went wrong.");
  });
});

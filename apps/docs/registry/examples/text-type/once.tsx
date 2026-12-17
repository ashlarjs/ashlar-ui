import { Show, createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { TextType } from "@ashlar-ui/ui/components/text-type";

/** Types one line once, then hands over: the follow-up appears when it is done. */
export default function TextTypeOnce() {
  const [done, setDone] = createSignal(false);
  const [run, setRun] = createSignal(0);
  return (
    <div class="flex w-96 max-w-full flex-col gap-3">
      <div class="rounded-2xl bg-card p-4 text-ui shadow-raised">
        {/* Keyed by run, so Replay starts it fresh. */}
        <Show when={run() + 1} keyed>
          {(_run) => (
            <TextType
              text="Revenue is up 6.2% on last week, mostly from annual plans in the EU. Refunds held steady."
              speed={22}
              onDone={() => setDone(true)}
            />
          )}
        </Show>
        <p class={`mt-3 text-ui-sm text-muted-foreground transition-opacity duration-standard ease-ash ${done() ? "" : "opacity-0"}`}>
          Based on 1,284 orders.
        </p>
      </div>
      <Button
        size="xs"
        variant="secondary"
        class="self-start"
        onClick={() => {
          setDone(false);
          setRun((n) => n + 1);
        }}
      >
        Replay
      </Button>
    </div>
  );
}

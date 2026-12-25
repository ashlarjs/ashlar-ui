import { UsageMeter } from "@ashlar-ui/ui/components/usage-meter";

import { createSignal, Show } from "solid-js";

export default function UsageMeterDemo() {
  const [open, toggle] = createSignal(false);
  return (
    <div class="flex w-full max-w-sm flex-col gap-5">
      <UsageMeter
        label="Storage"
        value={12.4}
        max={50}
        unit="GB"
        description="Files, attachments and backups."
      />
      <UsageMeter
        label="AI credits"
        value={910}
        max={1000}
        segments={[
          { label: "Answers", value: 600 },
          { label: "Imports", value: 310 },
        ]}
        history={{
          label: "Credits used each day",
          values: [20, 53, 25, 80, 64, 130, 90, 172, 126, 150],
        }}
        action={(level) => (
          <button
            type="button"
            aria-expanded={open() ? "true" : "false"}
            class="self-start rounded-md bg-muted px-3 py-1.5 text-ui-sm hover:bg-muted/75 focus-key:underline"
            onClick={() => toggle(!open())}
          >
            {level === "danger" ? "Review remaining credits" : "Plan details"}
          </button>
        )}
      />
      <Show when={open()}>
        <p class="text-ui-sm">90 credits left. Your allowance resets on 1 June.</p>
      </Show>
      <UsageMeter
        label="API calls this month"
        value={97}
        max={100}
        readout="percent"
        description="Calls stop at the limit."
      />
    </div>
  );
}

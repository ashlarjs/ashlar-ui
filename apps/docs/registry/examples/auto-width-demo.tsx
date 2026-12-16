import { Show, createSignal, onCleanup } from "solid-js";
import { AutoWidth } from "@ashlar-ui/ui/components/auto-width";
import { Button } from "@ashlar-ui/ui/components/button";
import { CheckIcon, LoaderIcon } from "@ashlar-ui/ui/icons";

type State = "idle" | "saving" | "saved";
const LABEL: Record<State, string> = { idle: "Unsaved changes", saving: "Saving…", saved: "All changes saved to the cloud" };

export default function AutoWidthDemo() {
  const [state, setState] = createSignal<State>("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  const save = () => {
    setState("saving");
    clearTimeout(timer);
    timer = setTimeout(() => setState("saved"), 1200);
  };
  return (
    <div class="flex flex-col items-center gap-group">
      <div class="flex items-center gap-1 rounded-full bg-popover p-1 shadow-surface">
        <AutoWidth aria-live="polite" class="text-ui-sm text-muted-foreground" contentClass="flex items-center gap-1.5 ps-3 pe-1.5">
          <Show when={state()} keyed>
            {(s) => (
              <span class="inline-flex items-center gap-1.5 transition-[opacity,filter] duration-standard ease-ash starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none">
                <Show when={s === "saving"}>
                  <LoaderIcon class="size-3.5 animate-spin motion-reduce:animate-none" />
                </Show>
                <Show when={s === "saved"}>
                  <CheckIcon class="size-3.5" />
                </Show>
                {LABEL[s]}
              </span>
            )}
          </Show>
        </AutoWidth>
        <Button size="sm" class="rounded-full" disabled={state() === "saving"} onClick={save}>
          Save
        </Button>
      </div>
      <Button variant="ghost" size="xs" onClick={() => setState("idle")}>
        Reset
      </Button>
    </div>
  );
}

import { For } from "solid-js";
import { PasswordInput } from "@ashlar-ui/ui/components/password-input";

export default function PasswordInputSizes() {
  return (
    <div class="flex w-64 max-w-full flex-col gap-3">
      <For each={["xs", "sm", "default", "lg"] as const}>{(size) => <PasswordInput size={size} value="hunter2-correct" aria-label={`Password, ${size}`} />}</For>
    </div>
  );
}

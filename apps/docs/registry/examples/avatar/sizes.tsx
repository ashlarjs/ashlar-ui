import { For } from "solid-js";
import { Avatar } from "@ashlar-ui/ui/components/avatar";

export default function AvatarSizes() {
  return (
    <div class="flex items-end gap-3">
      <For each={["xs", "sm", "md", "lg", "xl"] as const}>{(size) => <Avatar name="Ines Duarte" size={size} />}</For>
      <For each={["sm", "md", "lg", "xl"] as const}>{(size) => <Avatar name="Ops agent" kind="agent" seed="ops" size={size} />}</For>
    </div>
  );
}

import { For } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";

const VARIANTS = ["default", "secondary", "outline", "ghost", "destructive", "link", "inverse"] as const;

export default function ButtonVariants() {
  return (
    <div class="flex flex-wrap items-center justify-center gap-2">
      <For each={VARIANTS}>{(v) => <Button variant={v}>{v[0]!.toUpperCase() + v.slice(1)}</Button>}</For>
    </div>
  );
}

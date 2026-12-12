import { For } from "solid-js";
import { MethodBadge } from "@ashlar-ui/ui/components/endpoint";

const METHODS = ["get", "post", "put", "patch", "delete", "head", "options", "publish", "subscribe", "query", "mutation"];

/** Every method and operation kind; `size="sm"` fits sidebar rows. */
export default function EndpointMethods() {
  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap gap-2">
        <For each={METHODS}>{(m) => <MethodBadge method={m} />}</For>
      </div>
      <div class="flex flex-wrap gap-2">
        <For each={METHODS}>{(m) => <MethodBadge method={m} size="sm" />}</For>
      </div>
    </div>
  );
}

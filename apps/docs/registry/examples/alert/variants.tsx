import { For } from "solid-js";
import { Alert, AlertContent, AlertDescription, AlertIcon, AlertTitle } from "@ashlar-ui/ui/components/alert";

const VARIANTS = ["default", "info", "success", "warning", "destructive"] as const;

export default function AlertVariants() {
  return (
    <div class="flex w-full max-w-md flex-col gap-2">
      <For each={VARIANTS}>
        {(variant) => (
          <Alert variant={variant} size="sm">
            <AlertIcon />
            <AlertContent>
              <AlertTitle class="capitalize">{variant}</AlertTitle>
              <AlertDescription>Use it for a message of this weight.</AlertDescription>
            </AlertContent>
          </Alert>
        )}
      </For>
    </div>
  );
}

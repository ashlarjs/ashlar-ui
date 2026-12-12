import { Separator } from "@ashlar-ui/ui/components/separator";
import { Button } from "@ashlar-ui/ui/components/button";

export default function SeparatorLabelled() {
  return (
    <div class="flex w-full max-w-xs flex-col gap-4">
      <Button variant="secondary">Continue with GitHub</Button>
      <div class="flex items-center gap-3 text-ui-sm text-muted-foreground">
        <Separator class="flex-1" />
        <span>or</span>
        <Separator class="flex-1" />
      </div>
      <Button>Continue with email</Button>
      <div class="flex items-center gap-3">
        <Separator class="flex-1" />
        <Button size="xs" variant="ghost">Show 12 older</Button>
        <Separator class="flex-1" />
      </div>
    </div>
  );
}

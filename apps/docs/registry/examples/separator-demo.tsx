import { Separator } from "@ashlar-ui/ui/components/separator"

export default function SeparatorDemo() {
  return (
    <div class="flex w-full max-w-xs flex-col gap-3 text-ui">
      <div class="flex flex-col gap-1">
        <p class="font-medium">AshlarUI</p>
        <p class="text-muted-foreground">Components for desktop-density apps.</p>
      </div>
      <Separator />
      <div class="flex h-4 items-center gap-3 text-muted-foreground">
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Components</span>
        <Separator orientation="vertical" />
        <span>Templates</span>
      </div>
    </div>
  );
}

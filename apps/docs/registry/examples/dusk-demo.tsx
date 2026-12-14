import { Dusk } from "@ashlar-ui/ui/components/dusk";

export default function DuskDemo() {
  return (
    <Dusk preset="iris" class="dark h-96 w-[44rem] max-w-full rounded-3xl text-foreground">
      <div class="flex h-full flex-col justify-end gap-2 p-8">
        <p class="font-mono text-ui-xs tracking-[0.2em] text-muted-foreground uppercase">Launch week · Night build</p>
        <p class="text-4xl font-semibold tracking-tight">Ship after dark</p>
        <p class="text-ui-lg text-muted-foreground">Light rises from the horizon; move the pointer and it follows.</p>
      </div>
    </Dusk>
  );
}

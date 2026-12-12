import { HoverCard, HoverCardContent, HoverCardTrigger } from "@ashlar-ui/ui/components/hover-card"

export default function HoverCardDemo() {
  return (
    <div class="text-ui text-muted-foreground">
      Reviewed by{" "}
      <HoverCard>
        <HoverCardTrigger href="#">
          @mira
        </HoverCardTrigger>
        <HoverCardContent>
          <div class="flex items-start gap-3">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-ui-sm font-medium" aria-hidden="true">
              MC
            </span>
            <div class="flex flex-col gap-1">
              <p class="font-semibold">Mira Chen</p>
              <p class="text-muted-foreground">Design systems at Acme. Maintains the token pipeline.</p>
              <p class="text-ui-sm text-muted-foreground">Joined March 2024</p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

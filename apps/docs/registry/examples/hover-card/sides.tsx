import { For } from "solid-js"
import { Button } from "@ashlar-ui/ui/components/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@ashlar-ui/ui/components/hover-card"

export default function HoverCardSides() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <For each={["top", "right", "bottom", "left"] as const}>
        {(side) => (
          <HoverCard side={side} openDelay={200}>
            <HoverCardTrigger as={Button} variant="plain" size="sm">
              {side}
            </HoverCardTrigger>
            <HoverCardContent class="w-48">Opens on the {side}.</HoverCardContent>
          </HoverCard>
        )}
      </For>
    </div>
  );
}

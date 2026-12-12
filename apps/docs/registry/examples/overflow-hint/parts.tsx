import { For } from "solid-js"
import { FileIcon } from "@ashlar-ui/ui/icons"
import { OverflowHint, OverflowHintContent, OverflowHintTrigger } from "@ashlar-ui/ui/components/overflow-hint"

const files = [
  "src/app/(workspace)/projects/[projectId]/settings/members/page.tsx",
  "src/components/composer.tsx",
  "src/lib/transport/reconnect-with-backoff.ts",
]

export default function OverflowHintParts() {
  return (
    <ul class="flex w-64 flex-col frame-xl frame-p-1 bg-card text-ui shadow-raised">
      <For each={files}>{(path) => (
        <li class="flex h-7 items-center gap-1.5 rounded-inner px-2 hover:bg-secondary">
          <FileIcon class="size-4 shrink-0 text-muted-foreground" />
          <OverflowHint>
            <OverflowHintTrigger>{path}</OverflowHintTrigger>
            <OverflowHintContent>
              <span class="font-mono">{path}</span>
            </OverflowHintContent>
          </OverflowHint>
        </li>
      )}</For>
    </ul>
  );
}

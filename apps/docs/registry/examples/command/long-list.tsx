import { createSignal } from "solid-js";
import { ClockIcon, FileIcon } from "@ashlar-ui/ui/icons";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandVirtualItems } from "@ashlar-ui/ui/components/command";

// 5,000 paths, as a "go to file" over a real repository would list.
const areas = ["src/components", "src/routes", "src/lib", "packages/core", "packages/server", "apps/web", "docs/guides", "tests/e2e"];
const parts = ["button", "dialog", "table", "router", "cache", "session", "upload", "search", "billing", "theme", "invite", "audit"];
const kinds = [".tsx", ".ts", ".test.ts", ".css", ".md"];
const files = Array.from({ length: 5000 }, (_, i) => {
  const area = areas[i % areas.length];
  const name = `${parts[(i * 7) % parts.length]}-${parts[(i * 3 + 1) % parts.length]}-${Math.floor(i / 60)}`;
  return `${area}/${name}${kinds[i % kinds.length]}`;
});
const recent = ["src/components/button.tsx", "src/routes/settings.tsx", "packages/core/router.ts"];

export default function CommandLongList() {
  const [opened, setOpened] = createSignal("nothing yet");
  return (
    <div class="flex w-full max-w-md flex-col gap-2">
      <div class="rounded-xl shadow-surface">
        <Command>
          <CommandInput placeholder="Go to file…" aria-label="Go to file" />
          <CommandList>
            <CommandEmpty>No files found.</CommandEmpty>
            <CommandGroup heading="Recent">
              {recent.map((path) => (
                <CommandItem value={path} onSelect={setOpened}>
                  <ClockIcon />
                  <span class="truncate">{path}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading={`All files · ${files.length.toLocaleString("en")}`}>
              <CommandVirtualItems items={files} value={(path) => path}>
                {(path) => (
                  <CommandItem value={path} onSelect={setOpened}>
                    <FileIcon />
                    <span class="truncate">{path}</span>
                  </CommandItem>
                )}
              </CommandVirtualItems>
            </CommandGroup>
          </CommandList>
        </Command>
      </div>
      <p class="px-1 text-ui-sm text-muted-foreground">Opened: {opened()}</p>
    </div>
  );
}

import { createSignal, For } from "solid-js"
import { NavigationMenu, NavigationMenuLink } from "@ashlar-ui/ui/components/navigation-menu"

const sections = ["Docs", "Components", "Templates", "Changelog"]

export default function NavigationMenuHeaderTabs() {
  const [current, setCurrent] = createSignal("Docs")
  return (
    <div class="flex h-12 w-full max-w-xl items-stretch overflow-x-auto border-b border-border px-2 scrollbar-none">
      <NavigationMenu aria-label="Sections" class="h-12 items-stretch gap-1">
        <For each={sections}>
          {(s) => (
            <NavigationMenuLink
              variant="tab"
              href="#"
              active={s === current()}
              onClick={(e) => {
                e.preventDefault()
                setCurrent(s)
              }}
            >
              {s}
            </NavigationMenuLink>
          )}
        </For>
      </NavigationMenu>
    </div>
  );
}

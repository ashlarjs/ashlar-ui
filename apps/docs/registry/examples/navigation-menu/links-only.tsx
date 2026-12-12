import { For } from "solid-js"
import { NavigationMenu, NavigationMenuLink } from "@ashlar-ui/ui/components/navigation-menu"

export default function NavigationMenuLinksOnly() {
  return (
    <NavigationMenu aria-label="Site">
      <For each={["Overview", "Customers", "Pricing", "Blog"]}>
        {(l, i) => (
          <NavigationMenuLink variant="trigger" href="#" active={i() === 0}>
            {l}
          </NavigationMenuLink>
        )}
      </For>
    </NavigationMenu>
  );
}

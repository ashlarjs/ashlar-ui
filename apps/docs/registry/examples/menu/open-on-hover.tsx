import { For } from "solid-js"
import { BookIcon, ChevronDownIcon, CodeIcon, FileTextIcon, GithubIcon, SparklesIcon, UsersIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ashlar-ui/ui/components/menu"

const menus = [
  { label: "Product", items: [{ icon: SparklesIcon, label: "Features" }, { icon: CodeIcon, label: "Integrations" }] },
  { label: "Resources", items: [{ icon: BookIcon, label: "Docs" }, { icon: FileTextIcon, label: "Changelog" }] },
  { label: "Company", items: [{ icon: UsersIcon, label: "About" }, { icon: GithubIcon, label: "Open source" }] },
]

export default function MenuOpenOnHover() {
  return (
    <div class="flex items-center gap-1">
      <For each={menus}>
        {(menu) => (
          <Menu openOnHover>
            <MenuTrigger as={Button} variant="ghost" size="sm" class="group">
              {menu.label}
              <ChevronDownIcon data-icon="inline-end" class="transition-transform duration-quick ease-ash group-data-expanded:rotate-180" />
            </MenuTrigger>
            <MenuContent>
              <For each={menu.items}>
                {(item) => (
                  <MenuItem>
                    <item.icon />
                    {item.label}
                  </MenuItem>
                )}
              </For>
            </MenuContent>
          </Menu>
        )}
      </For>
    </div>
  );
}

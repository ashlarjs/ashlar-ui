import { For } from "solid-js"
import { SidebarNav, SidebarNavContent, SidebarNavLink, SidebarNavList, SidebarNavSection } from "@ashlar-ui/ui/components/sidebar-nav"

const sections = [
  { label: "Sections", pages: ["Introduction", "Installation", "Theming"] },
  { label: "Forms", pages: ["Button", "Checkbox", "Input"] },
]

export default function SidebarNavCaptions() {
  return (
    <div class="flex h-80 w-60 flex-col overflow-hidden rounded-xl shadow-raised">
      <SidebarNav variant="fill" indicator="fill">
        <SidebarNavContent aria-label="Docs" class="pt-3">
          <For each={sections}>
            {(s) => (
              <SidebarNavSection level="label" label={s.label}>
                <SidebarNavList>
                  <For each={s.pages}>
                    {(p) => (
                      <SidebarNavLink href="#" active={p === "Button"}>
                        {p}
                      </SidebarNavLink>
                    )}
                  </For>
                </SidebarNavList>
              </SidebarNavSection>
            )}
          </For>
        </SidebarNavContent>
      </SidebarNav>
    </div>
  );
}

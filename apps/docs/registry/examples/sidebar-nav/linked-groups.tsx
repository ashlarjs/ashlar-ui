import { createSignal, For } from "solid-js"
import { SidebarNav, SidebarNavContent, SidebarNavLink, SidebarNavList, SidebarNavSection } from "@ashlar-ui/ui/components/sidebar-nav"

const groups = [
  { label: "Forms", href: "#forms", pages: ["Button", "Input", "Select"] },
  { label: "Overlays", href: "#overlays", pages: ["Dialog", "Menu", "Popover"] },
]

/** Group labels open their own overview page; the chevron beside them still folds the rows. */
export default function SidebarNavLinkedGroups() {
  const [current, setCurrent] = createSignal("#forms")
  // Links here only change the demo's current page.
  const follow = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a")
    if (!a) return
    e.preventDefault()
    setCurrent(a.getAttribute("href") ?? "")
  }
  return (
    <div class="flex h-80 w-60 flex-col overflow-hidden rounded-xl bg-background shadow-raised" onClick={follow}>
      <SidebarNav>
        <SidebarNavContent aria-label="Components" class="pt-3">
          <SidebarNavSection label="Components" href="#components" active={current() === "#components"}>
            <For each={groups}>
              {(g) => (
                <SidebarNavSection level="group" label={g.label} href={g.href} active={current() === g.href}>
                  <SidebarNavList>
                    <For each={g.pages}>
                      {(p) => {
                        const href = `${g.href}-${p.toLowerCase()}`
                        return (
                          <SidebarNavLink href={href} active={current() === href}>
                            {p}
                          </SidebarNavLink>
                        )
                      }}
                    </For>
                  </SidebarNavList>
                </SidebarNavSection>
              )}
            </For>
          </SidebarNavSection>
        </SidebarNavContent>
      </SidebarNav>
    </div>
  );
}

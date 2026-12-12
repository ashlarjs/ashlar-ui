import { createSignal, For } from "solid-js"
import { SidebarNav, SidebarNavContent, SidebarNavLink, SidebarNavList, SidebarNavSection } from "@ashlar-ui/ui/components/sidebar-nav"

const KEY = "sidebar-nav-example-collapsed"
const groups = [
  { label: "Guides", pages: ["Quickstart"], folders: [{ label: "Deploy", pages: ["Preview", "Production"] }] },
  { label: "Reference", pages: ["CLI"], folders: [{ label: "API", pages: ["Client", "Server"] }] },
]

function load(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]
  } catch {
    return []
  }
}

/** Sections and groups stay folded across visits: the open state lives in localStorage. */
export default function SidebarNavPersisted() {
  const [collapsed, setCollapsed] = createSignal<string[]>(typeof localStorage === "undefined" ? [] : load())
  const setOpen = (label: string, open: boolean) => {
    const next = open ? collapsed().filter((l) => l !== label) : [...collapsed(), label]
    setCollapsed(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // storage can be unavailable
    }
  }
  return (
    <div class="flex h-80 w-60 flex-col overflow-hidden rounded-xl bg-background shadow-raised">
      <SidebarNav>
        <SidebarNavContent aria-label="Docs" class="pt-3">
          <For each={groups}>
            {(g) => (
              <SidebarNavSection label={g.label} open={!collapsed().includes(g.label)} onOpenChange={(o) => setOpen(g.label, o)}>
                <SidebarNavList>
                  <For each={g.pages}>{(p) => <SidebarNavLink href="#">{p}</SidebarNavLink>}</For>
                </SidebarNavList>
                <For each={g.folders}>
                  {(f) => {
                    const key = `${g.label}/${f.label}`
                    return (
                      <SidebarNavSection level="group" label={f.label} open={!collapsed().includes(key)} onOpenChange={(o) => setOpen(key, o)}>
                        <SidebarNavList>
                          <For each={f.pages}>
                            {(p) => (
                              <SidebarNavLink href="#" active={p === "Production"}>
                                {p}
                              </SidebarNavLink>
                            )}
                          </For>
                        </SidebarNavList>
                      </SidebarNavSection>
                    )
                  }}
                </For>
              </SidebarNavSection>
            )}
          </For>
        </SidebarNavContent>
      </SidebarNav>
    </div>
  );
}

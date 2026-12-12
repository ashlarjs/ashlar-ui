import { createSignal } from "solid-js"
import type { JSX } from "@solidjs/web"
import { BracesIcon, FileIcon, TerminalIcon } from "@ashlar-ui/ui/icons"
import { SidebarNav, SidebarNavContent, SidebarNavLink, SidebarNavList, SidebarNavSection } from "@ashlar-ui/ui/components/sidebar-nav"

/** Rows and group labels without an icon start where the icon rows' text starts. */
export default function SidebarNavIconGroups() {
  const [current, setCurrent] = createSignal("#api-client")
  const go = (href: string) => (e: MouseEvent) => {
    e.preventDefault()
    setCurrent(href)
  }
  const Row = (p: { href: string; label: string; icon?: JSX.Element }) => (
    <SidebarNavLink href={p.href} icon={p.icon} onClick={go(p.href)} active={current() === p.href}>
      {p.label}
    </SidebarNavLink>
  )
  return (
    <div class="flex h-80 w-60 flex-col overflow-hidden rounded-xl bg-background shadow-raised">
      <SidebarNav>
        <SidebarNavContent aria-label="Reference" class="pt-3">
          <SidebarNavSection label="Reference">
            <SidebarNavList>
              <Row href="#cli" label="CLI" icon={<TerminalIcon />} />
            </SidebarNavList>
            <SidebarNavSection level="group" label="API" icon={<BracesIcon />} href="#api" active={current() === "#api"}>
              <SidebarNavList>
                <Row href="#api-client" label="Client" />
                <Row href="#api-server" label="Server" />
              </SidebarNavList>
            </SidebarNavSection>
            <SidebarNavSection level="group" label="Guides" href="#guides" active={current() === "#guides"}>
              <SidebarNavList>
                <Row href="#guides-deploy" label="Deploy" />
                <Row href="#guides-domains" label="Domains" />
              </SidebarNavList>
            </SidebarNavSection>
            <SidebarNavList>
              <Row href="#output" label="Output" icon={<FileIcon />} />
            </SidebarNavList>
          </SidebarNavSection>
        </SidebarNavContent>
      </SidebarNav>
    </div>
  );
}

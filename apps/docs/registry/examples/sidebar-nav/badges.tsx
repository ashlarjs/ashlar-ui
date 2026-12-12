import { CloudIcon, HomeIcon, PaletteIcon, PlugIcon, SettingsIcon } from "@ashlar-ui/ui/icons"
import { Badge } from "@ashlar-ui/ui/components/badge"
import { SidebarNav, SidebarNavContent, SidebarNavLink, SidebarNavList, SidebarNavSection } from "@ashlar-ui/ui/components/sidebar-nav"

export default function SidebarNavBadges() {
  // A component, not one element: each row gets its own badge.
  const Fresh = () => (
    <Badge variant="primary" size="sm">
      New
    </Badge>
  )
  return (
    <div class="flex h-96 w-60 flex-col overflow-hidden rounded-xl bg-background shadow-raised">
      <SidebarNav>
        <SidebarNavContent aria-label="Guide" class="pt-3">
          <SidebarNavList>
            <SidebarNavLink href="#" icon={<HomeIcon />}>
              Introduction
            </SidebarNavLink>
          </SidebarNavList>
          <SidebarNavSection label="Guide" badge={<Fresh />}>
            <SidebarNavSection level="label" label="Write">
              <SidebarNavList>
                <SidebarNavLink href="#" icon={<PaletteIcon />} active>
                  Theming
                </SidebarNavLink>
                <SidebarNavLink href="#" icon={<PlugIcon />} badge={<Fresh />}>
                  Plugins
                </SidebarNavLink>
              </SidebarNavList>
            </SidebarNavSection>
            <SidebarNavSection level="label" label="Ship" badge={<Fresh />}>
              <SidebarNavList>
                <SidebarNavLink href="#" icon={<SettingsIcon />}>
                  Configuration
                </SidebarNavLink>
                <SidebarNavLink href="#" icon={<CloudIcon />}>
                  Deploying
                </SidebarNavLink>
              </SidebarNavList>
            </SidebarNavSection>
            <SidebarNavSection level="group" label="Recipes" badge={<Fresh />}>
              <SidebarNavList>
                <SidebarNavLink href="#">Search</SidebarNavLink>
                <SidebarNavLink href="#">Math</SidebarNavLink>
              </SidebarNavList>
            </SidebarNavSection>
          </SidebarNavSection>
        </SidebarNavContent>
      </SidebarNav>
    </div>
  );
}

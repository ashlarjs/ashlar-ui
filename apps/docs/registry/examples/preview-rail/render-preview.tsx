import { CalendarDaysIcon, ChartIcon, HomeIcon, InboxIcon, SettingsIcon } from "@ashlar-ui/ui/icons";
import { PreviewRail, type PreviewRailItem } from "@ashlar-ui/ui/components/preview-rail";

// Icons are getters, so each rail gets its own elements.
const items: PreviewRailItem[] = [
  { id: "home", label: "Home", get icon() { return <HomeIcon />; }, description: "Today at a glance." },
  { id: "inbox", label: "Inbox", get icon() { return <InboxIcon />; }, description: "12 unread · 3 need a reply" },
  { id: "calendar", label: "Calendar", get icon() { return <CalendarDaysIcon />; }, description: "Next: design review at 3pm" },
  { id: "reports", label: "Reports", get icon() { return <ChartIcon />; }, description: "Spending is down 8% this month" },
  { id: "settings", label: "Settings", get icon() { return <SettingsIcon />; }, description: "Account, notifications, billing" },
  { id: "archive", label: "Archive", description: "Older than 90 days", disabled: true },
];

export default function PreviewRailRenderPreview() {
  return (
    <div class="flex w-full max-w-md gap-10">
      <PreviewRail items={items} defaultValue="inbox" label="Default preview" />
      <PreviewRail
        items={items}
        defaultValue="inbox"
        label="Custom preview"
        renderPreview={(item) => (
          <p class="text-ui">
            <span class="font-medium">{item.label}</span>
            <span class="text-muted-foreground"> — {item.description}</span>
          </p>
        )}
      />
    </div>
  );
}

import { Kbd } from "@ashlar-ui/ui/components/kbd";
import { TipsPanel } from "@ashlar-ui/ui/components/tips-panel";

export default function TipsPanelDemo() {
  return (
    <TipsPanel
      title="Get more out of your workspace"
      onClose={() => {}}
      tips={[
        { id: "search", title: "Search anything", description: <>Press <Kbd keys={["mod", "K"]} size="sm" /> from any page.</>, action: "Try it", primary: true },
        { id: "digest", title: "Weekly digest", description: "A summary of what changed, every Monday.", action: "Turn on", doneLabel: "On" },
        { id: "invite", title: "Invite your team", description: "Work together on projects and comments.", action: "Invite" },
      ]}
    />
  );
}

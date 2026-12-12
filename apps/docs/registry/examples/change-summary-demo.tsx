import { ChangeSummary } from "@ashlar-ui/ui/components/change-summary";

export default function ChangeSummaryDemo() {
  return (
    <ChangeSummary
      period="This week"
      changes={[
        { label: "Visitors", change: "Up 6.1% to 18.2K", tone: "good" },
        { label: "Sign-ups", change: "Down 2.4% to 412", tone: "bad" },
        { label: "Bounce rate", change: "Down 3 points to 41%", tone: "good", direction: "down" },
        { label: "Avg. session", change: "Unchanged at 2m 40s" },
      ]}
    />
  );
}

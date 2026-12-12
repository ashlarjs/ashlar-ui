import { SmartRecommendation } from "@ashlar-ui/ui/components/smart-recommendation";

export default function SmartRecommendationDemo() {
  return (
    <SmartRecommendation
      options={[
        { id: "incremental", label: "Incremental sync", reason: "Only 3% of rows changed since the last run, so syncing the changes takes seconds.", signal: 3 },
        { id: "full", label: "Full resync", reason: "Rebuilds everything. Safe, but takes about 40 minutes at this size.", signal: 1 },
        { id: "snapshot", label: "Snapshot restore", reason: "Restores last night's snapshot and replays today's changes.", signal: 2 },
      ]}
    />
  );
}

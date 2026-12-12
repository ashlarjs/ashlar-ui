import { Button } from "@ashlar-ui/ui/components/button";
import { Timeline, TimelineDescription, TimelineItem, TimelineTitle } from "@ashlar-ui/ui/components/timeline";

export default function TimelineDemo() {
  return (
    <Timeline class="w-full max-w-md">
      <TimelineItem time="09:12" tone="success">
        <TimelineTitle>Deploy finished</TimelineTitle>
        <TimelineDescription>Version 2.4.0 is live in all regions.</TimelineDescription>
      </TimelineItem>
      <TimelineItem time="09:04" tone="warning" action={<Button size="xs" variant="secondary">View</Button>}>
        <TimelineTitle>Slow health check</TimelineTitle>
        <TimelineDescription>eu-west took 4.2s to report healthy.</TimelineDescription>
      </TimelineItem>
      <TimelineItem time="08:58">
        <TimelineTitle>Deploy started</TimelineTitle>
        <TimelineDescription>Triggered by a merge into main.</TimelineDescription>
      </TimelineItem>
    </Timeline>
  );
}

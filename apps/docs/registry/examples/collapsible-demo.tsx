import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ashlar-ui/ui/components/collapsible";

export default function CollapsibleDemo() {
  return (
    <Collapsible class="w-full max-w-sm">
      <CollapsibleTrigger chevron>3 more files changed</CollapsibleTrigger>
      <CollapsiblePanel>
        <ul class="mt-2 flex flex-col gap-1 font-mono text-ui-sm text-muted-foreground">
          <li>src/routes/settings.tsx</li>
          <li>src/lib/billing.ts</li>
          <li>src/lib/billing.test.ts</li>
        </ul>
      </CollapsiblePanel>
    </Collapsible>
  );
}

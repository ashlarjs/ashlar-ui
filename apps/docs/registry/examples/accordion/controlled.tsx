import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@ashlar-ui/ui/components/accordion";

const STEPS = [
  { id: "connect", title: "1. Connect a data source", body: "Pick Postgres, BigQuery or a CSV upload." },
  { id: "model", title: "2. Choose what to track", body: "Select the tables and the events that matter." },
  { id: "invite", title: "3. Invite your team", body: "Send links; people join with their work email." },
];

export default function AccordionControlled() {
  const [open, setOpen] = createSignal<string[]>(["connect"]);
  const index = () => STEPS.findIndex((s) => s.id === open()[0]);
  return (
    <div class="flex w-full max-w-md flex-col gap-3">
      <Accordion collapsible value={open()} onChange={setOpen}>
        {STEPS.map((s) => (
          <AccordionItem value={s.id}>
            <AccordionTrigger>{s.title}</AccordionTrigger>
            <AccordionPanel>{s.body}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
      <div class="flex justify-end gap-1.5">
        <Button size="xs" variant="ghost" disabled={index() <= 0} onClick={() => setOpen([STEPS[index() - 1].id])}>Back</Button>
        <Button size="xs" variant="secondary" disabled={index() >= STEPS.length - 1} onClick={() => setOpen([STEPS[Math.max(index(), -1) + 1].id])}>Next step</Button>
      </div>
    </div>
  );
}

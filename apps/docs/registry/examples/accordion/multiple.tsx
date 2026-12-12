import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@ashlar-ui/ui/components/accordion";

/** `multiple` lets several sections stay open; `ghost` drops the card. */
export default function AccordionMultiple() {
  return (
    <Accordion multiple variant="ghost" defaultValue={["a", "b"]} class="w-full max-w-md">
      <AccordionItem value="a">
        <AccordionTrigger>Notifications</AccordionTrigger>
        <AccordionPanel>Email, push and a weekly digest, each with its own switch.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>Privacy</AccordionTrigger>
        <AccordionPanel>Who can see your profile and which projects show on it.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="c" disabled>
        <AccordionTrigger>Single sign-on</AccordionTrigger>
        <AccordionPanel>Available on the Business plan.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@ashlar-ui/ui/components/accordion";

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["billing"]} collapsible class="w-full max-w-md">
      <AccordionItem value="billing">
        <AccordionTrigger>When am I billed?</AccordionTrigger>
        <AccordionPanel>On the first of each month, for the seats you used the month before.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="seats">
        <AccordionTrigger>Can I remove a seat mid-month?</AccordionTrigger>
        <AccordionPanel>Yes. The seat stays usable until the end of the period and is not billed again.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="export">
        <AccordionTrigger>How do I export my data?</AccordionTrigger>
        <AccordionPanel>Settings → Workspace → Export builds a zip of every project and emails you a link.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

import { BellIcon, LockIcon, UsersIcon } from "@ashlar-ui/ui/icons";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@ashlar-ui/ui/components/accordion";

export default function AccordionIcons() {
  return (
    <Accordion collapsible defaultValue={["notify"]} class="flex w-full max-w-md flex-col gap-2">
      <AccordionItem value="notify">
        <AccordionTrigger icon={<BellIcon />}>Notifications</AccordionTrigger>
        <AccordionPanel>Mentions, replies and a weekly digest. Each has its own switch in Settings.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="team">
        <AccordionTrigger icon={<UsersIcon />}>Team access</AccordionTrigger>
        <AccordionPanel>Admins invite people and set roles. Members see every shared project.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="security">
        <AccordionTrigger icon={<LockIcon />}>Security</AccordionTrigger>
        <AccordionPanel>Two-factor sign-in, passkeys and the list of signed-in devices.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

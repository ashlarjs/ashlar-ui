import { Alert, AlertAction, AlertContent, AlertDescription, AlertTitle } from "@ashlar-ui/ui/components/alert";
import { Avatar } from "@ashlar-ui/ui/components/avatar";
import { Button } from "@ashlar-ui/ui/components/button";

export default function AlertAvatar() {
  return (
    <Alert class="max-w-md">
      <Avatar name="Theo Okafor" size="sm" />
      <AlertContent>
        <AlertTitle>Theo asked for access</AlertTitle>
        <AlertDescription>To the “Q4 forecast” sheet, as an editor.</AlertDescription>
      </AlertContent>
      <AlertAction class="flex gap-1.5">
        <Button size="xs" variant="ghost">Decline</Button>
        <Button size="xs" variant="secondary">Approve</Button>
      </AlertAction>
    </Alert>
  );
}

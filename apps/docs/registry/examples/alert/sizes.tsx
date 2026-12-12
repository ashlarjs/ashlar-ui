import { Alert, AlertContent, AlertDescription, AlertIcon } from "@ashlar-ui/ui/components/alert";

export default function AlertSizes() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-2">
      <Alert size="sm" variant="info">
        <AlertIcon />
        <AlertContent><AlertDescription>Changes apply to new invites only.</AlertDescription></AlertContent>
      </Alert>
      <Alert size="sm" variant="warning">
        <AlertIcon />
        <AlertContent><AlertDescription>This key expires in 3 days.</AlertDescription></AlertContent>
      </Alert>
    </div>
  );
}

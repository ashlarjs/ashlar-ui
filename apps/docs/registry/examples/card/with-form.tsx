import { Button } from "@ashlar-ui/ui/components/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@ashlar-ui/ui/components/card"
import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"

export default function CardWithForm() {
  return (
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Invite a teammate</CardTitle>
        <CardDescription>They get access to every shared project.</CardDescription>
      </CardHeader>
      <CardContent class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <Label for="invite-name">Name</Label>
          <Input id="invite-name" placeholder="Dana Reyes" />
        </div>
        <div class="flex flex-col gap-2">
          <Label for="invite-email">Email</Label>
          <Input id="invite-email" type="email" placeholder="dana@example.com" />
        </div>
      </CardContent>
      <CardFooter class="justify-end">
        <Button variant="ghost" size="sm">
          Cancel
        </Button>
        <Button size="sm">Send invite</Button>
      </CardFooter>
    </Card>
  );
}

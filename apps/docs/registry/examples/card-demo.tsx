import { MoreHorizontalIcon } from "@ashlar-ui/ui/icons";
import { Button } from "@ashlar-ui/ui/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@ashlar-ui/ui/components/card";

export default function CardDemo() {
  return (
    <div class="flex w-full flex-col items-center gap-6">
      <Card class="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Weekly digest</CardTitle>
          <CardDescription>
            Sales, stock and open tasks, every Monday.
          </CardDescription>
          <CardAction>
            <Button variant="ghost" size="icon-sm" aria-label="More">
              <MoreHorizontalIcon />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent class="text-muted-foreground">
          Next run Monday 9:00.
        </CardContent>
        <CardFooter class="justify-end">
          <Button variant="secondary" size="sm">
            Edit
          </Button>
          <Button size="sm">Run now</Button>
        </CardFooter>
      </Card>
      <Card variant="inset" class="w-full max-w-sm">
        <CardPanel>
          <CardHeader>
            <CardTitle>Pro</CardTitle>
            <CardDescription>Unlimited agents, priority runs.</CardDescription>
          </CardHeader>
          <CardContent class="flex items-baseline gap-1">
            <span class="text-3xl font-semibold tracking-tight tabular-nums">$24</span>
            <span class="text-ui text-muted-foreground">/mo</span>
          </CardContent>
        </CardPanel>
        <CardFooter class="justify-between px-4 py-3">
          <span class="text-ui-sm text-muted-foreground">Billed yearly</span>
          <Button size="sm">Upgrade</Button>
        </CardFooter>
      </Card>
    </div>
  );
}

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
          <CardContent class="text-2xl font-semibold tabular-nums">
            $24/mo
          </CardContent>
        </CardPanel>
        <CardFooter class="justify-between py-3">
          <span class="text-muted-foreground">Billed yearly</span>
          <Button size="sm">Upgrade</Button>
        </CardFooter>
      </Card>
    </div>
  );
}

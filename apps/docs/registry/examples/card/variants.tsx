import { Card, CardContent, CardDescription, CardHeader, CardPanel, CardTitle } from "@ashlar-ui/ui/components/card"

const variants = ["default", "outline", "ghost"] as const

export default function CardVariants() {
  return (
    <div class="grid w-full max-w-2xl grid-cols-2 items-start gap-3">
      {variants.map((variant) => (
        <Card variant={variant}>
          <CardHeader>
            <CardTitle class="capitalize">{variant}</CardTitle>
            <CardDescription>Weekly active users</CardDescription>
          </CardHeader>
          <CardContent class="text-2xl font-semibold tabular-nums">1,284</CardContent>
        </Card>
      ))}
      <Card variant="inset">
        <CardPanel>
          <CardHeader>
            <CardTitle>Inset</CardTitle>
            <CardDescription>Weekly active users</CardDescription>
          </CardHeader>
          <CardContent class="text-2xl font-semibold tabular-nums">1,284</CardContent>
        </CardPanel>
      </Card>
    </div>
  );
}

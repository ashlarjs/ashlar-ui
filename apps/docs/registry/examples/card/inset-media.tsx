import { ImageIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardPanel, CardTitle } from "@ashlar-ui/ui/components/card"

export default function CardInsetMedia() {
  return (
    <Card variant="inset" class="w-full max-w-sm">
      <CardPanel class="pt-0">
        <div class="flex aspect-video items-center justify-center bg-linear-to-br from-primary/25 to-primary/5 text-primary-text">
          <ImageIcon class="size-6" />
        </div>
        <CardHeader>
          <CardTitle>Kyoto, autumn</CardTitle>
          <CardDescription>48 photos from Nov 12–18.</CardDescription>
        </CardHeader>
        <CardContent class="text-muted-foreground">Shared with 3 people.</CardContent>
      </CardPanel>
      <CardFooter class="justify-end py-3">
        <Button variant="secondary" size="sm">
          Open album
        </Button>
      </CardFooter>
    </Card>
  );
}

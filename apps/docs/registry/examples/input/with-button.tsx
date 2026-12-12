import { Button } from "@ashlar-ui/ui/components/button"
import { Input } from "@ashlar-ui/ui/components/input"

export default function InputWithButton() {
  return (
    <form class="flex w-full max-w-sm items-center gap-2">
      <Input type="email" placeholder="you@example.com" aria-label="Email" />
      <Button type="submit">Subscribe</Button>
    </form>
  );
}

import { ArrowLeftIcon, ArrowRightIcon } from "@ashlar-ui/ui/icons"
import { Card } from "@ashlar-ui/ui/components/card"

export default function CardLinkCards() {
  return (
    <nav aria-label="Pagination" class="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
      <Card interactive size="sm" as="a" href="#" rel="prev" class="gap-1 px-4">
        <span class="flex items-center gap-1 text-ui-sm text-muted-foreground">
          <ArrowLeftIcon class="size-3.5 rtl:-scale-x-100" />
          Previous
        </span>
        <span class="text-ui-lg font-medium">Installation</span>
      </Card>
      <Card interactive size="sm" as="a" href="#" rel="next" class="items-end gap-1 px-4 text-end">
        <span class="flex items-center gap-1 text-ui-sm text-muted-foreground">
          Next
          <ArrowRightIcon class="size-3.5 rtl:-scale-x-100" />
        </span>
        <span class="text-ui-lg font-medium">Theming</span>
      </Card>
    </nav>
  );
}

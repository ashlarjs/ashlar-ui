import { Button } from "@ashlar-ui/ui/components/button";

const Plus = () => (
  <svg data-icon="inline-start" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const Dots = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="6" cy="12" r="1.6" />
    <circle cx="12" cy="12" r="1.6" />
    <circle cx="18" cy="12" r="1.6" />
  </svg>
);

/** `data-icon="inline-start"` trims the padding on the icon's side so the label looks centred. */
export default function ButtonWithIcon() {
  return (
    <div class="flex items-center gap-2">
      <Button>
        <Plus />
        New trade
      </Button>
      <Button variant="secondary" size="icon" aria-label="More actions">
        <Dots />
      </Button>
      <Button variant="outline" disabled>
        Disabled
      </Button>
    </div>
  );
}

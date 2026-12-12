import { ThemeSwitch, ThemeToggle } from "@ashlar-ui/ui/components/theme-toggle";

export default function ThemeToggleDemo() {
  return (
    <div class="flex items-center gap-4">
      <ThemeToggle />
      <ThemeToggle variant="ghost" modes="tri" />
      <ThemeSwitch />
    </div>
  );
}

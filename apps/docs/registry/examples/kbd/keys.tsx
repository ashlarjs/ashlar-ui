import { Kbd } from "@ashlar-ui/ui/components/kbd";

/** `keys` draws named keys for the reader's platform and spells them out for screen readers. */
export default function KbdKeys() {
  return (
    <div class="flex flex-wrap items-center gap-3">
      <Kbd keys={["mod", "K"]} />
      <Kbd keys={["shift", "mod", "P"]} />
      <Kbd keys="esc" />
      <Kbd keys={["alt", "up"]} platform="mac" />
      <Kbd keys={["alt", "up"]} platform="other" />
    </div>
  );
}

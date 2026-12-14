import { Halo } from "@ashlar-ui/ui/components/halo";

const INDIGO = ["#080d2c", "#1833c9", "#4f46e5", "#7668ff", "#b8d0ff"];

export default function HaloDemo() {
  return (
    <Halo colors={INDIGO} class="dark h-80 w-[44rem] max-w-full rounded-3xl text-foreground">
      <div class="flex h-full flex-col justify-end gap-1.5 p-8">
        <p class="text-3xl font-semibold tracking-tight">Ship the week's review</p>
        <p class="text-ui-lg text-muted-foreground">Colour swirls into an arc of light behind; the words stay still.</p>
      </div>
    </Halo>
  );
}

import { Halo } from "@ashlar-ui/ui/components/halo";

export default function HaloDemo() {
  return (
    <Halo class="h-72 w-[40rem] max-w-full rounded-2xl shadow-raised">
      <div class="flex h-full flex-col justify-end gap-1 p-6">
        <p class="text-2xl font-semibold tracking-tight">Ship the week's review</p>
        <p class="text-ui text-muted-foreground">An arc of light sweeps behind; the words stay still.</p>
      </div>
    </Halo>
  );
}

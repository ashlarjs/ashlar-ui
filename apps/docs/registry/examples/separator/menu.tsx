import { Separator } from "@ashlar-ui/ui/components/separator";

export default function SeparatorMenu() {
  const row = "rounded-md px-2 py-1.5 text-ui hover:bg-secondary";
  return (
    <div class="flex w-56 flex-col gap-1 rounded-xl bg-card p-1.5 shadow-raised">
      <div class={row}>Profile</div>
      <div class={row}>Billing</div>
      <Separator class="my-1" />
      <div class={row}>Invite people</div>
      <div class={row}>Settings</div>
      <Separator class="my-1" />
      <div class={row + " text-destructive-text"}>Log out</div>
    </div>
  );
}

import { Avatar } from "@ashlar-ui/ui/components/avatar";

export default function AvatarShapes() {
  return (
    <div class="flex flex-col gap-4">
      <div class="flex items-center gap-3">
        <Avatar name="Mara Lindqvist" status="online" />
        <Avatar name="Theo Okafor" status="away" />
        <Avatar name="Ines Duarte" status="busy" />
        <Avatar name="Kenji Mori" status="offline" />
      </div>
      <div class="flex items-center gap-3">
        <Avatar name="Acme Inc" shape="rounded" />
        <Avatar name="Northpine" shape="rounded" size="lg" />
        <Avatar name="Quill Studio" shape="rounded" size="xl" />
      </div>
    </div>
  );
}

import { Avatar, AvatarGroup } from "@ashlar-ui/ui/components/avatar";

export default function AvatarDemo() {
  return (
    <div class="flex flex-col items-start gap-5">
      <div class="flex items-center gap-3">
        <Avatar name="Mara Lindqvist" status="online" />
        <Avatar name="Theo Okafor" status="away" size="lg" />
        <Avatar name="Build agent" kind="agent" seed="build" working />
        <Avatar name="Review agent" kind="agent" seed="review" size="lg" />
      </div>
      <AvatarGroup max={3}>
        <Avatar name="Mara Lindqvist" />
        <Avatar name="Theo Okafor" />
        <Avatar name="Ines Duarte" />
        <Avatar name="Kenji Mori" />
        <Avatar name="Ada Novak" />
      </AvatarGroup>
    </div>
  );
}

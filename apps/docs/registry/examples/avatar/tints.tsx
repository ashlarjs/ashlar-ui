import { Avatar } from "@ashlar-ui/ui/components/avatar";

const PEOPLE = ["Mara Lindqvist", "Theo Okafor", "Ines Duarte", "Kenji Mori", "Ada Novak", "Ravi Shah", "Lena Fischer", "Omar Haddad"];

export default function AvatarTints() {
  return (
    <div class="flex flex-wrap gap-2">
      {PEOPLE.map((n) => <Avatar name={n} size="lg" />)}
    </div>
  );
}

import { GlobeIcon, LockIcon, UsersIcon } from "@ashlar-ui/ui/icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ashlar-ui/ui/components/select";

const access = [
  { value: "private", label: "Only me", icon: LockIcon },
  { value: "team", label: "My team", icon: UsersIcon },
  { value: "public", label: "Anyone with the link", icon: GlobeIcon },
];
type Access = (typeof access)[number];

export default function SelectWithIcons() {
  return (
    <Select<Access>
      options={access}
      optionValue="value"
      optionTextValue="label"
      defaultValue={access[1]}
      aria-label="Who can see this"
      itemComponent={(p) => {
        const Icon = p.item.rawValue.icon;
        return (
          <SelectItem item={p.item}>
            <Icon class="text-muted-foreground" />
            {p.item.rawValue.label}
          </SelectItem>
        );
      }}
    >
      <SelectTrigger class="w-56">
        <SelectValue<Access>>
          {(s) => {
            const Icon = s.selectedOption().icon;
            return (
              <span class="flex items-center gap-2">
                <Icon class="text-muted-foreground" />
                {s.selectedOption().label}
              </span>
            );
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent />
    </Select>
  );
}

import { createMemo, createSignal } from "solid-js";
import { Input } from "@ashlar-ui/ui/components/input";
import { MenuList, MenuListEmpty, MenuListItem, MenuListItemText, MenuListVirtualItems, type MenuListHandle } from "@ashlar-ui/ui/components/menu-list";

// A mention picker over a 2,000-person workspace. Focus stays in the field; the arrow keys,
// Enter and Tab reach every match, though only the rows in view render.
const first = ["Ada", "Bram", "Chloé", "Dev", "Esra", "Femi", "Greta", "Hiro", "Ines", "Jun", "Kofi", "Lena", "Mateo", "Noor", "Oskar", "Priya", "Quinn", "Rafa", "Sana", "Theo"];
const last = ["Okafor", "Lindqvist", "Duarte", "Mori", "Nakamura", "Haddad", "Novak", "Silva", "Brennan", "Kaur", "Ferrari", "Osei", "Varga", "Ito", "Moreau", "Larsen", "Costa", "Weber", "Yilmaz", "Adeyemi"];
const teams = ["Design", "Platform", "Growth", "Support", "Data", "Mobile", "Security", "Finance"];
const people = Array.from({ length: 2000 }, (_, i) => ({
  id: `u${i}`,
  name: `${first[i % first.length]} ${last[Math.floor(i / first.length) % last.length]}`,
  team: teams[(i * 5) % teams.length],
}));

export default function MenuListLongList() {
  const [query, setQuery] = createSignal("");
  const [picked, setPicked] = createSignal("nobody yet");
  let list: MenuListHandle | undefined;
  const matches = createMemo(() => {
    const q = query().trim().toLowerCase();
    return q ? people.filter((p) => p.name.toLowerCase().includes(q) || p.team.toLowerCase().startsWith(q)) : people;
  });
  return (
    <div class="flex w-72 max-w-full flex-col gap-2">
      <Input
        placeholder="Mention someone…"
        aria-label="Mention someone"
        value={query()}
        onInput={(e) => setQuery(e.currentTarget.value)}
        onKeyDown={(e) => list?.onKeyDown(e) && e.preventDefault()}
      />
      <MenuList handle={(h) => (list = h)} aria-label="People">
        <MenuListVirtualItems items={matches()} value={(p) => p.id} estimateSize={42}>
          {(p) => (
            <MenuListItem value={p.id} onSelect={() => setPicked(`${p.name} (${p.team})`)}>
              <MenuListItemText title={p.name} description={p.team} />
            </MenuListItem>
          )}
        </MenuListVirtualItems>
        {matches().length === 0 && <MenuListEmpty>No one matches.</MenuListEmpty>}
      </MenuList>
      <p class="px-1 text-ui-sm text-muted-foreground">Mentioned: {picked()}</p>
    </div>
  );
}

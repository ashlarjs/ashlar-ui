import { createSignal, For } from "solid-js"
import { BoldIcon, ChevronDownIcon, CodeIcon, ItalicIcon, LinkIcon, StrikethroughIcon, UnderlineIcon } from "@ashlar-ui/ui/icons"
import { NavMenu, NavMenuContent, NavMenuItem, NavMenuTrigger } from "@ashlar-ui/ui/lib/nav-menu"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggle } from "@ashlar-ui/ui/components/toolbar"

const marks = [
  { id: "bold", label: "Bold", Icon: BoldIcon },
  { id: "italic", label: "Italic", Icon: ItalicIcon },
  { id: "underline", label: "Underline", Icon: UnderlineIcon },
  { id: "strike", label: "Strikethrough", Icon: StrikethroughIcon },
  { id: "code", label: "Code", Icon: CodeIcon },
]

export default function ToolbarDemo() {
  const [active, setActive] = createSignal<string[]>(["bold"])
  const [block, setBlock] = createSignal("Text")
  return (
    <Toolbar variant="floating" aria-label="Format">
      <NavMenu placement="bottom-start" gutter={6}>
        <NavMenuTrigger as={ToolbarButton} size="label">
          {block()}
          <ChevronDownIcon class="size-3 opacity-60" />
        </NavMenuTrigger>
        <NavMenuContent class="w-40">
          <For each={["Text", "Heading 1", "Heading 2", "Quote"]}>{(b) => <NavMenuItem onSelect={() => setBlock(b)}>{b}</NavMenuItem>}</For>
        </NavMenuContent>
      </NavMenu>
      <ToolbarSeparator />
      <For each={marks}>
        {({ id, label, Icon }) => (
          <ToolbarToggle
            aria-label={label}
            pressed={active().includes(id)}
            onChange={(on) => setActive((a) => (on ? [...a, id] : a.filter((x) => x !== id)))}
          >
            <Icon />
          </ToolbarToggle>
        )}
      </For>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Link">
        <LinkIcon />
      </ToolbarButton>
    </Toolbar>
  );
}

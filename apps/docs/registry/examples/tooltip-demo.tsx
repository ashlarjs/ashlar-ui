import { createSignal, onSettled } from "solid-js"
import { CopyIcon, EditIcon, SettingsIcon, TrashIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Tooltip, TooltipContent, TooltipKbd, TooltipTrigger } from "@ashlar-ui/ui/components/tooltip"

const actions = [
  { label: "Edit", kbd: "E", icon: EditIcon },
  { label: "Copy", kbd: "⌘C", icon: CopyIcon },
  { label: "Settings", icon: SettingsIcon },
  { label: "Delete", kbd: "⌫", icon: TrashIcon },
]

type Options = { side?: "top" | "right" | "bottom" | "left"; delay?: number; preview?: boolean }

export default function TooltipDemo(props: Options) {
  const side = "top"
  const delay = 300
  const [active, setActive] = createSignal("")

  onSettled(() => {
    if (!props.preview) return
    setActive("Copy")
    const close = () => setActive("")
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }
    window.addEventListener("scroll", close, { passive: true })
    window.addEventListener("keydown", escape)
    return () => {
      window.removeEventListener("scroll", close)
      window.removeEventListener("keydown", escape)
    }
  })

  return (
    <div class="flex items-center gap-1 rounded-xl bg-background p-1.5 shadow-surface">
      {actions.map(({ label, kbd, icon: Icon }) => (
        <Tooltip
          side={props.side ?? side}
          delay={props.delay ?? delay}
          open={active() === label}
          onOpenChange={(open) => setActive((current) => open ? label : current === label ? "" : current)}
        >
          <TooltipTrigger as={Button} variant="ghost" size="icon" aria-label={label} class="size-9 data-expanded:bg-fill-active">
            <Icon class="size-4" />
          </TooltipTrigger>
          <TooltipContent>
            {label}
            {kbd && <TooltipKbd>{kbd}</TooltipKbd>}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

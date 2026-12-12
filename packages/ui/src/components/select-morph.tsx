import { Select as KSelect } from "@kobalte/core/select";
import { animate } from "motion";
import type { JSX } from "@solidjs/web";
import { createContext, createSignal, omit, onSettled, useContext } from "solid-js";
import { ChevronDownIcon } from "../icons";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn, type KobalteAttrs } from "../lib/utils";
import { useFieldControl } from "./field";
import { Select, SelectValue, useSelectTriggerLabel, type SelectProps } from "./select";

/*
 * MorphSelect: a select whose trigger grows into the option list. The popup is laid over the
 * trigger (a negative gutter of the trigger's height) and starts as a box of the trigger's size;
 * its height then animates to the content's. The first row mirrors the trigger, so the hand-off
 * is seamless. Keyboard, typeahead and ARIA come from the Select primitive.
 *
 *   <MorphSelect options={sorts} placeholder="Sort by">
 *     <MorphSelectTrigger><SelectValue /></MorphSelectTrigger>
 *     <MorphSelectContent />
 *   </MorphSelect>
 *
 * shortcut: closing fades rather than shrinking back into the trigger; add a height exit if wanted.
 */

const MorphContext = createContext<{ height: () => number; setHeight: (h: number) => void } | null>(null);

/** Shared row geometry for the trigger and the popup's mirrored header. */
const row = "flex h-8 w-full items-center gap-2 ps-3 pe-2.5 text-ui [&_svg]:size-3.5 [&_svg]:shrink-0";

export function MorphSelect<Option, OptGroup = never>(props: SelectProps<Option, NoInfer<OptGroup>>) {
  const [height, setHeight] = createSignal(32);
  return (
    <MorphContext value={{ height, setHeight }}>
      <Select<Option, OptGroup> gutter={-height()} placement="bottom-start" {...(props as any)} />
    </MorphContext>
  );
}

export function MorphSelectTrigger(props: KobalteAttrs<JSX.ButtonHTMLAttributes<HTMLButtonElement>>) {
  const ctx = useContext(MorphContext);
  const field = useFieldControl();
  const naming = useSelectTriggerLabel();
  const rest = omit(props, "class", "children");
  let el!: HTMLButtonElement;
  onSettled(() => {
    ctx?.setHeight(el.offsetHeight);
  });
  return (
    <KSelect.Trigger
      ref={el}
      data-slot="morph-select-trigger"
      {...naming}
      id={field.id}
      aria-describedby={field["aria-describedby"]}
      class={cn(
        row,
        "min-w-44 cursor-pointer rounded-xl bg-card shadow-raised outline-none select-none transition-[box-shadow,background-color] duration-instant hover:bg-accent hover:shadow-raised-hover focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-64",
        props.class,
      )}
      {...(rest as any)}
    >
      {props.children}
      <KSelect.Icon class="flex text-muted-foreground">
        <ChevronDownIcon />
      </KSelect.Icon>
    </KSelect.Trigger>
  );
}

export type MorphSelectContentProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** What the mirrored first row shows. Defaults to the current value; match it to your trigger. */
  header?: JSX.Element;
};

export function MorphSelectContent(props: MorphSelectContentProps) {
  const ctx = useContext(MorphContext);
  const rest = omit(props, "class", "header");
  // Runs each time the popup mounts (on open): grow from the trigger's height to the content's.
  const grow = (box: HTMLDivElement) =>
    requestAnimationFrame(() => {
      if (reducedMotion()) {
        animate(box, { opacity: [0, 1] }, { duration: DURATION.quick });
        return;
      }
      const to = box.scrollHeight;
      const from = ctx?.height() ?? 32;
      animate(box, { height: [`${from}px`, `${to}px`] }, { duration: DURATION.calm, ease: EASE_OUT as never }).then(() => {
        box.style.height = "";
      });
      const list = box.querySelector<HTMLElement>("[role=listbox]");
      if (list) animate(list, { opacity: [0, 1], y: [-6, 0] }, { duration: DURATION.standard, delay: 0.06, ease: EASE_OUT as never });
    });
  return (
    <KSelect.Portal>
      <KSelect.Content
        data-slot="morph-select-content"
        class={cn(
          "z-50 w-(--kb-popper-anchor-width) overflow-clip rounded-xl bg-popover text-popover-foreground shadow-surface outline-none",
          "data-closed:animate-out data-closed:fade-out-0 data-closed:duration-instant motion-reduce:animate-none",
          props.class,
        )}
        {...rest}
      >
        <div ref={grow} class="flex flex-col overflow-hidden">
          {/* Mirrors the trigger row; clicks reach the trigger beneath, which closes the list. */}
          <div aria-hidden="true" class={cn(row, "pointer-events-none shrink-0")}>
            {props.header ?? <SelectValue />}
            <ChevronDownIcon class="rotate-180 text-muted-foreground" />
          </div>
          <div aria-hidden="true" class="mx-3 h-px shrink-0 bg-border" />
          <KSelect.Listbox
            class="max-h-[min(18rem,calc(var(--kb-popper-content-available-height)-2rem))] overflow-y-auto p-1.5 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          />
        </div>
      </KSelect.Content>
    </KSelect.Portal>
  );
}

export { SelectValue as MorphSelectValue, SelectItem as MorphSelectItem } from "./select";

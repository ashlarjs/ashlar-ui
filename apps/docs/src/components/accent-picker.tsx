import { createSignal, For, onSettled } from "solid-js";
import { ACCENTS, applyAccent, onThemeChange, storedAccent, type Accent } from "@/lib/theme";

/** The site's accent, as labelled chips: the same pick as the header's swatches, kept in step with them and remembered. */
export function AccentPicker() {
  const [accent, setAccent] = createSignal<Accent>("neutral");

  onSettled(() => {
    const sync = () => setAccent(storedAccent());
    sync();
    return onThemeChange(sync);
  });

  function pick(next: Accent) {
    setAccent(next);
    applyAccent(next);
  }

  return (
    <div
      data-slot="accent-picker"
      role="radiogroup"
      aria-label="Accent"
      class="not-typeset flex flex-wrap gap-2"
    >
      <For each={ACCENTS}>
        {(name) => (
          <button
            type="button"
            role="radio"
            aria-checked={accent() === name ? "true" : "false"}
            onClick={() => pick(name)}
            class="flex h-8 items-center gap-2 rounded-full bg-secondary ps-1.5 pe-3 text-ui font-medium capitalize outline-none transition-colors duration-instant text-muted-foreground hover:bg-fill-active hover:text-foreground focus-key:focus-border aria-checked:text-foreground aria-checked:shadow-[inset_0_0_0_1.5px_var(--foreground)]"
          >
            <span data-accent={name} class="size-5 rounded-full bg-primary shadow-[inset_0_0_0_1px_var(--border-strong)]" />
            {name}
          </button>
        )}
      </For>
    </div>
  );
}

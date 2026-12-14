import { Loading, type ParentProps } from "solid-js";

/** The live demo above a component page and each example: the component on a plain surface. */
export function Preview(props: ParentProps<{ dir?: "ltr" | "rtl" }>) {
  return (
    <div
      data-slot="preview"
      dir={props.dir}
      class="not-typeset flex min-h-60 items-center justify-center overflow-x-auto rounded-2xl bg-shell px-6 py-10"
    >
      <Loading fallback={<span class="text-ui-sm text-muted-foreground">Loading demo…</span>}>
        <div class="flex w-full max-w-xl justify-center">{props.children}</div>
      </Loading>
    </div>
  );
}

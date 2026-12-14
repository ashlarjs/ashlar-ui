import { createSignal, onSettled, Show } from "solid-js";
import { Demo } from "./demo";
import { demoLoader } from "./demos";

/**
 * A demo that loads once it nears the viewport, for pages that show many (the components wall).
 * The server renders the empty frame; the browser mounts the demo when it scrolls into range, so
 * the page downloads only the demos someone looks at.
 */
export function VisibleDemo(props: { id: string; class?: string }) {
  const [near, setNear] = createSignal(false);
  let frame: HTMLDivElement | undefined;
  onSettled(() => {
    if (!frame) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "480px" },
    );
    io.observe(frame);
    return () => io.disconnect();
  });
  return (
    <div ref={(el) => (frame = el)} class={props.class}>
      <Show when={near()}>
        <Demo id={props.id} load={demoLoader(props.id)} />
      </Show>
    </div>
  );
}

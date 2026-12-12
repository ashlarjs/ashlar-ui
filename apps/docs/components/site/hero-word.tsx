import { createSignal, onSettled } from "solid-js";
import { TextCascade } from "@ashlar-ui/ui/components/text-cascade";

/** The headline's last words, rolling through what people build with the library. Still under reduced motion. */
export default function HeroWord(props: { words: string[] }) {
  const [i, setI] = createSignal(0);
  onSettled(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = props.words.length;
    const id = setInterval(() => setI((v) => (v + 1) % n), 2600);
    return () => clearInterval(id);
  });
  return <TextCascade text={props.words[i()]!} stagger={30} class="landing-word" />;
}

import { createSignal, onSettled } from "solid-js";
import { LightRays, type LightRaysConfig } from "@ashlar-ui/ui/components/light-rays";
import { THEME_CHANGE_EVENT } from "@/lib/theme";

/*
 * The landing hero's backdrop: shafts of cool light falling behind the headline, from the
 * library's own Light Rays. Additive light reads on the dark theme; on the light theme the beams
 * paint their own soft slate colour instead, since added light vanishes on white.
 */

const DARK: Partial<LightRaysConfig> = { count: 24, spread: 1.15, top: -0.35, length: 0.95, width: 0.008, glow: 0.22, intensity: 1.2, shimmer: 0.6 };
const LIGHT: Partial<LightRaysConfig> = {
  ...DARK,
  colorA: "#7f9fd9",
  colorB: "#9fd6e6",
  colorC: "#d9a3bd",
  ink: 0.8,
  intensity: 0.6,
};

export default function HeroRays(props: { class?: string }) {
  const isDark = () => document.documentElement.classList.contains("dark");
  const [dark, setDark] = createSignal(true);
  onSettled(() => {
    const sync = () => setDark(isDark());
    sync();
    window.addEventListener(THEME_CHANGE_EVENT, sync);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, sync);
  });
  return <LightRays config={dark() ? DARK : LIGHT} class={props.class} />;
}

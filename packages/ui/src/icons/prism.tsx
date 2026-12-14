import { createUniqueId, For } from "solid-js";

/**
 * Prism artwork lives on a 48-unit grid. Each closed path is a separate plane,
 * from the rear silhouette to the front edge. Counters use even-odd winding.
 * Keep paint servers local so two copies can have different colours.
 */
const planes = {
  layers: [
    "M4 29Q2 30.5 5 32L21 41Q24 42.5 27 41L43 32Q46 30.5 44 29L26 19Q24 18 22 19Z",
    "M4 22Q2 23.5 5 25L21 34Q24 35.5 27 34L43 25Q46 23.5 44 22L26 12Q24 11 22 12Z",
    "M4 15Q2 16.5 5 18L21 27Q24 28.5 27 27L43 18Q46 16.5 44 15L26 5Q24 4 22 5Z",
  ],
  folder: [
    "M4 12Q4 7 9 7H17Q19 7 21 9L24 12H39Q44 12 44 17V35Q44 40 39 40H9Q4 40 4 35Z",
    "M9 18Q9 15 12 15H36Q39 15 39 18V35H9Z",
    "M3 24Q2 20 7 20H41Q46 20 45 24L43 36Q42 40 38 40H10Q6 40 5 36Z",
  ],
  chart: [
    "M30 10Q30 5 35 5H38Q42 5 42 10V38Q42 41 39 41H30Z",
    "M18 20Q18 15 23 15H27Q32 15 32 20V41H18Z",
    "M5 29Q5 25 9 25H16Q20 25 20 29V41H9Q5 41 5 37Z",
  ],
  pie: [
    "M22 6A18 18 0 1 0 42 26H24Q22 26 22 24Z",
    "M26 5Q26 3 28 4Q42 6 44 20Q45 22 43 22H28Q26 22 26 20Z",
  ],
  bookmark: [
    "M15 10Q16 5 21 6L38 9Q42 10 41 15L36 40Q35 43 32 40L24 31L11 35Q9 35 10 32Z",
    "M8 11Q8 6 13 6H29Q34 6 34 11V40Q34 44 31 42L21 35L11 42Q8 44 8 40Z",
  ],
  mail: [
    "M4 15Q4 9 10 9H38Q44 9 44 15V34Q44 40 38 40H10Q4 40 4 34Z",
    "M4 34V16L27 32L42 38Q41 40 37 40H10Q4 40 4 34Z",
    "M4 14Q4 9 10 9H38Q44 9 44 14L27 27Q24 29 21 27Z",
  ],
  cloud: [
    "M8 30V22A14 14 0 0 1 36 22V33Z",
    "M19 38A13 13 0 1 1 42 25Q47 36 37 38Z",
    "M13 38A10 10 0 1 1 22 24Q31 24 34 32L40 37Q39 38 35 38Z",
  ],
  bolt: [
    "M27 4Q32 0 31 6L28 19H40Q43 19 41 22L19 44Q15 47 16 42L20 29H8Q5 29 7 26Z",
    "M27 4Q32 0 31 6L28 19L7 28Q6 27 7 26Z",
  ],
  heart: [
    "M24 42L7 26C-4 14 11 -2 22 10L24 12L26 10C37 -2 52 14 41 26Z",
    "M24 42L7 26C-4 14 11 -2 22 10L34 23Q37 26 34 32Z",
  ],
  shield: [
    "M21 4Q24 3 27 4L40 9Q42 10 42 13C42 29 38 37 24 44C10 37 6 29 6 13Q6 10 8 9Z",
    "M24 4V44C10 37 6 29 6 13Q6 10 8 9L21 4Q22 3.6 24 4Z",
  ],
  aperture: [
    "M24 4A20 20 0 1 1 24 44A20 20 0 1 1 24 4ZM24 15A9 9 0 1 0 24 33A9 9 0 1 0 24 15Z",
    "M24 4A20 20 0 0 1 43 18H17ZM7 34A20 20 0 0 1 8 12L21 34ZM41 34A20 20 0 0 1 21 44L34 22Z",
  ],
  play: [
    "M10 10Q10 2 17 6L41 20Q47 24 41 28L17 42Q10 46 10 38Z",
    "M10 10Q10 2 17 6L41 20Q44 22 44 24L10 32Z",
  ],
} as const;

export type PrismName = keyof typeof planes;
export const prismNames = Object.keys(planes) as PrismName[];
export type PrismProps = {
  name: PrismName;
  size?: number;
  color?: string;
  class?: string;
  label?: string;
  /** Supply a stable prefix when each icon is rendered in a separate SSR root. */
  idPrefix?: string;
};

export function PrismIcon(props: PrismProps) {
  const id = props.idPrefix ?? `prism-${createUniqueId()}`;
  const url = (part: string) => `url(#${id}-${part})`;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width={props.size ?? 48} height={props.size ?? 48}
      class={props.class} role={props.label ? "img" : undefined} aria-label={props.label} aria-hidden={props.label ? undefined : "true"}>
      <defs>
        <linearGradient id={id + "-shade"} x2=".35" y2="1">
          <stop stop-color="white" stop-opacity=".35" />
          <stop offset=".42" stop-color="white" stop-opacity="0" />
          <stop offset="1" stop-color="#100830" stop-opacity=".48" />
        </linearGradient>
        <linearGradient id={id + "-light"} x1="0" y1="0" x2=".5" y2="1">
          <stop stop-color="white" stop-opacity=".82" />
          <stop offset=".52" stop-color="white" stop-opacity=".26" />
          <stop offset="1" stop-color="white" stop-opacity=".04" />
        </linearGradient>
      </defs>
      <For each={planes[props.name]}>{(d, i) => (
        <g fill-rule="evenodd" stroke-linejoin="round">
          <path d={d} transform="translate(0 1)" fill={props.color ?? "currentColor"} />
          <path d={d} transform="translate(0 1)" fill="#100830" opacity=".35" />
          <path d={d} fill={props.color ?? "currentColor"} />
          <path d={d} fill={url(i() ? "light" : "shade")} stroke={url("light")} stroke-width=".9" />
        </g>
      )}</For>
    </svg>
  );
}

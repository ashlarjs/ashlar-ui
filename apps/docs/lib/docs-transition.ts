import { animate } from "motion";
import { DURATION, EASE_OUT, reducedMotion } from "@ashlar-ui/ui/lib/motion";

const EASE_EXIT = [0.4, 0, 1, 1] as const;
const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;

// Capture only static text. Never duplicate an island, heading, link or control.
function snapshot(header: HTMLElement) {
  const bounds = header.getBoundingClientRect();
  const nodes = header.querySelectorAll<HTMLElement>("[data-slot=breadcrumb-item], h1, :scope > p");
  const parts = Array.from(nodes, node => {
    const box = node.getBoundingClientRect();
    return { node, fontFamily: getComputedStyle(node).fontFamily, x: box.x - bounds.x, y: box.y - bounds.y, width: box.width };
  });
  return { header, bounds, parts, path: location.pathname };
}

function navDirection(fromPath: string, toPath: string) {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-docs-sidebar] a[href]"));
  const from = links.findIndex(a => a.pathname === fromPath);
  const to = links.findIndex(a => a.pathname === toPath);
  return from >= 0 && to >= 0 && to < from ? -1 : 1;
}

let previous: ReturnType<typeof snapshot> | undefined;
let finish: (() => void) | undefined;

document.addEventListener("astro:before-swap", () => {
  finish?.();
  const header = document.querySelector<HTMLElement>("[data-docs-intro]");
  previous = header && !reducedMotion() && header.getBoundingClientRect().bottom > 56
    ? snapshot(header) : undefined;
});

document.addEventListener("astro:after-swap", () => {
  const old = previous;
  previous = undefined;
  const header = document.querySelector<HTMLElement>("[data-docs-intro]");
  if (!old || !header || reducedMotion() || location.hash) return;
  const next = snapshot(header);
  if (next.parts.length !== old.parts.length || Math.abs(next.bounds.top - old.bounds.top) > 48) return;

  const dir = navDirection(old.path, next.path);
  const animations: Promise<void>[] = [];
  const cleanups: (() => void)[] = [];
  const move = (node: HTMLElement, dx: number, dy: number) => {
    if ((Math.abs(dx) < 1 && Math.abs(dy) < 1) || Math.abs(dy) > 160) return;
    node.style.transform = `translate(${dx}px, ${dy}px)`;
    const slide = animate(node, { transform: "translate(0px, 0px)" }, { duration: DURATION.calm, ease: EASE_OUT });
    animations.push(slide.finished);
    cleanups.push(() => { slide.cancel(); node.style.transform = ""; });
  };

  for (const [i, part] of next.parts.entries()) {
    const prior = old.parts[i];
    const node = part.node;
    if (prior.node.textContent === node.textContent) {
      move(node, prior.x - part.x, prior.y - part.y);
      continue;
    }
    const outgoing = document.createElement("div");
    outgoing.className = prior.node.className;
    outgoing.style.transition = "none";
    outgoing.inert = true;
    outgoing.setAttribute("aria-hidden", "true");
    outgoing.dataset.docsOutgoing = "";
    outgoing.append(...Array.from(prior.node.childNodes, child => child.cloneNode(true)));
    Object.assign(outgoing.style, {
      position: "absolute", left: prior.x + "px", top: prior.y + "px", width: prior.width + "px",
      margin: "0", pointerEvents: "none", fontFamily: prior.fontFamily, willChange: "transform, opacity",
    });
    if (node.matches("li")) {
      outgoing.classList.add("text-ui-sm", "text-muted-foreground");
      outgoing.style.whiteSpace = "nowrap";
      outgoing.querySelector("a")?.removeAttribute("href");
      outgoing.querySelector("[aria-current]")?.removeAttribute("aria-current");
    }
    header.append(outgoing);

    const isHeading = node.matches("h1");
    const isDesc = node.matches("p");
    const exitDist = isHeading ? 6 : 4;
    const enterDist = isHeading ? 12 : isDesc ? 8 : 7;
    const exitDelay = isDesc ? .02 : isHeading ? .01 : 0;
    const enterDelay = isDesc ? .09 : isHeading ? .055 : .035;
    const enterDuration = isHeading || isDesc ? .28 : .22;

    // Set the first frame synchronously before Astro hands the new DOM to the browser.
    node.style.opacity = "0";
    node.style.transform = `translateY(${dir * enterDist}px)`;
    node.style.willChange = "transform, opacity";

    const exit = animate(outgoing, {
      opacity: [1, 0],
      transform: ["translateY(0px)", `translateY(${-dir * exitDist}px)`],
    }, { duration: .11, delay: exitDelay, ease: EASE_EXIT });
    const enter = animate(node, {
      opacity: [0, 1],
      transform: [`translateY(${dir * enterDist}px)`, "translateY(0px)"],
    }, { duration: enterDuration, delay: enterDelay, ease: EASE_SETTLE });
    animations.push(exit.finished, enter.finished);
    cleanups.push(() => {
      outgoing.remove();
      exit.cancel();
      enter.cancel();
      node.style.opacity = "";
      node.style.transform = "";
      node.style.willChange = "";
    });
  }
  const body = header.nextElementSibling;
  if (body instanceof HTMLElement) move(body, 0, old.bounds.height - next.bounds.height);
  const cleanup = () => {
    if (finish !== cleanup) return;
    cleanups.forEach(clear => clear());
    finish = undefined;
  };
  finish = cleanup;
  void Promise.allSettled(animations).then(cleanup);
});
